package edu.yavirac.plpgsqlacademy.sandbox;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import edu.yavirac.plpgsqlacademy.config.SandboxProperties;
import jakarta.annotation.PreDestroy;
import org.postgresql.util.PSQLException;
import org.postgresql.util.ServerErrorMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.function.BiFunction;
import java.util.regex.Pattern;

@Service
public class SandboxExecutorService {

    private static final Logger log = LoggerFactory.getLogger(SandboxExecutorService.class);

    // Defensa en profundidad adicional (la barrera principal es el rol sin privilegios + contenedor aislado)
    private static final List<Pattern> FORBIDDEN_PATTERNS = List.of(
            Pattern.compile("(?i)\\bALTER\\s+(ROLE|USER|SYSTEM|DATABASE)\\b"),
            Pattern.compile("(?i)\\bSET\\s+(LOCAL\\s+|SESSION\\s+)?(ROLE|SESSION\\s+AUTHORIZATION|statement_timeout|lock_timeout|search_path)\\b"),
            Pattern.compile("(?i)\\bRESET\\s+(ALL|ROLE|statement_timeout|lock_timeout|search_path)\\b"),
            Pattern.compile("(?i)\\bCOPY\\b[^;]*\\bPROGRAM\\b"),
            Pattern.compile("(?i)\\bCREATE\\s+(OR\\s+REPLACE\\s+)?EXTENSION\\b"),
            Pattern.compile("(?i)\\bpg_(terminate|cancel)_backend\\b"),
            Pattern.compile("(?i)\\bpg_(read_file|read_binary_file|ls_dir|stat_file)\\b")
    );

    private final SandboxProperties props;
    private final HikariDataSource adminDataSource;
    private final HikariDataSource runnerDataSource;

    public SandboxExecutorService(SandboxProperties props) {
        this.props = props;
        this.adminDataSource = buildPool("sandbox-admin-pool", props.getAdminUsername(), props.getAdminPassword(), 6);
        this.runnerDataSource = buildPool("sandbox-runner-pool", props.getRunnerUsername(), props.getRunnerPassword(), 20);
    }

    private HikariDataSource buildPool(String name, String username, String password, int maxSize) {
        HikariConfig cfg = new HikariConfig();
        cfg.setPoolName(name);
        cfg.setJdbcUrl(props.getUrl());
        cfg.setUsername(username);
        cfg.setPassword(password);
        cfg.setDriverClassName("org.postgresql.Driver");
        cfg.setMaximumPoolSize(maxSize);
        cfg.setMinimumIdle(1);
        cfg.setConnectionTimeout(5000);
        cfg.setInitializationFailTimeout(-1);
        return new HikariDataSource(cfg);
    }

    @PreDestroy
    public void shutdown() {
        adminDataSource.close();
        runnerDataSource.close();
    }

    public boolean isHealthy() {
        try (Connection c = runnerDataSource.getConnection();
             Statement st = c.createStatement();
             ResultSet rs = st.executeQuery("SELECT 1")) {
            return rs.next();
        } catch (Exception e) {
            log.warn("Sandbox health check failed: {}", e.getMessage());
            return false;
        }
    }

    public record RawExecutionResult(
            boolean success,
            long executionMs,
            List<String> notices,
            List<SandboxDtos.ResultTable> resultTables,
            SandboxDtos.SqlErrorInfo error
    ) {}

    public RawExecutionResult executeStandalone(String setupSql, String studentCode) {
        return runInEphemeralSchema(setupSql, studentCode, (conn, outcome) -> outcome);
    }

    public <T> T runInEphemeralSchema(
            String setupSql,
            String studentCode,
            BiFunction<Connection, RawExecutionResult, T> verifier
    ) {
        String policyViolation = validatePolicy(studentCode);
        if (policyViolation != null) {
            RawExecutionResult blocked = new RawExecutionResult(
                    false, 0L, List.of(), List.of(),
                    new SandboxDtos.SqlErrorInfo("SANDBOX_POLICY", policyViolation, null, null, null, null, null)
            );
            return verifier.apply(null, blocked);
        }

        String schemaName = "run_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        boolean schemaCreated = false;
        try {
            createEphemeralSchema(schemaName);
            schemaCreated = true;

            try (Connection runnerConn = runnerDataSource.getConnection()) {
                runnerConn.setAutoCommit(true);
                configureRunnerSession(runnerConn, schemaName);

                if (setupSql != null && !setupSql.isBlank()) {
                    try (Statement setupStmt = runnerConn.createStatement()) {
                        setupStmt.setQueryTimeout(Math.max(4, (props.getStatementTimeoutMs() / 1000) + 1));
                        setupStmt.execute(setupSql);
                    }
                }

                RawExecutionResult outcome = executeStudentCode(runnerConn, studentCode);
                return verifier.apply(runnerConn, outcome);
            }
        } catch (SQLException e) {
            log.error("Error de infraestructura en sandbox PostgreSQL", e);
            RawExecutionResult err = new RawExecutionResult(
                    false, 0L, List.of(), List.of(),
                    extractSqlError(e, studentCode)
            );
            return verifier.apply(null, err);
        } finally {
            if (schemaCreated) {
                dropEphemeralSchema(schemaName);
            }
        }
    }

    private String validatePolicy(String code) {
        if (code == null || code.isBlank()) {
            return "El código SQL/PLpgSQL no puede estar vacío.";
        }
        if (code.length() > props.getMaxCodeLength()) {
            return "El código excede el tamaño máximo permitido (" + props.getMaxCodeLength() + " caracteres).";
        }
        for (Pattern p : FORBIDDEN_PATTERNS) {
            if (p.matcher(code).find()) {
                return "La sentencia contiene una operación administrativa restringida por la política de seguridad del laboratorio.";
            }
        }
        return null;
    }

    private void createEphemeralSchema(String schemaName) throws SQLException {
        String runner = props.getRunnerUsername();
        try (Connection adminConn = adminDataSource.getConnection();
             Statement st = adminConn.createStatement()) {
            st.execute("CREATE SCHEMA " + schemaName + " AUTHORIZATION " + runner);
            st.execute("REVOKE ALL ON SCHEMA " + schemaName + " FROM PUBLIC");
            st.execute("GRANT ALL ON SCHEMA " + schemaName + " TO " + runner);
        }
    }

    private void dropEphemeralSchema(String schemaName) {
        try (Connection adminConn = adminDataSource.getConnection();
             Statement st = adminConn.createStatement()) {
            st.execute("DROP SCHEMA IF EXISTS " + schemaName + " CASCADE");
        } catch (SQLException e) {
            log.warn("No se pudo eliminar esquema temporal {}: {}", schemaName, e.getMessage());
        }
    }

    public void configureRunnerSession(Connection conn, String schemaName) throws SQLException {
        try (Statement st = conn.createStatement()) {
            st.execute("SET search_path TO " + schemaName);
            st.execute("SET statement_timeout = '" + props.getStatementTimeoutMs() + "ms'");
            st.execute("SET lock_timeout = '" + props.getLockTimeoutMs() + "ms'");
            st.execute("SET client_min_messages = 'notice'");
        }
    }

    private RawExecutionResult executeStudentCode(Connection conn, String code) {
        long startNs = System.nanoTime();
        List<String> notices = new ArrayList<>();
        List<SandboxDtos.ResultTable> tables = new ArrayList<>();

        try (Statement st = conn.createStatement()) {
            st.setQueryTimeout(Math.max(4, (props.getStatementTimeoutMs() / 1000) + 1));
            st.setMaxRows(props.getMaxRows() + 1);

            boolean hasResultSet = st.execute(code);
            collectWarnings(st.getWarnings(), notices);
            st.clearWarnings();

            while (true) {
                if (hasResultSet) {
                    try (ResultSet rs = st.getResultSet()) {
                        tables.add(readResultTable(rs));
                    }
                } else {
                    int updateCount = st.getUpdateCount();
                    if (updateCount == -1) {
                        break;
                    }
                }
                hasResultSet = st.getMoreResults();
                collectWarnings(st.getWarnings(), notices);
                st.clearWarnings();
            }

            long elapsedMs = (System.nanoTime() - startNs) / 1_000_000L;
            return new RawExecutionResult(true, elapsedMs, notices, tables, null);
        } catch (SQLException e) {
            long elapsedMs = (System.nanoTime() - startNs) / 1_000_000L;
            return new RawExecutionResult(false, elapsedMs, notices, tables, extractSqlError(e, code));
        }
    }

    private void collectWarnings(SQLWarning warning, List<String> notices) {
        SQLWarning current = warning;
        while (current != null && notices.size() < props.getMaxNotices()) {
            String msg = current.getMessage();
            if (msg != null && !msg.isBlank()) {
                notices.add(msg.trim());
            }
            current = current.getNextWarning();
        }
    }

    private SandboxDtos.ResultTable readResultTable(ResultSet rs) throws SQLException {
        ResultSetMetaData meta = rs.getMetaData();
        int colCount = meta.getColumnCount();
        List<String> columns = new ArrayList<>(colCount);
        for (int i = 1; i <= colCount; i++) {
            columns.add(meta.getColumnLabel(i));
        }
        List<List<String>> rows = new ArrayList<>();
        boolean truncated = false;
        while (rs.next()) {
            if (rows.size() >= props.getMaxRows()) {
                truncated = true;
                break;
            }
            List<String> row = new ArrayList<>(colCount);
            for (int i = 1; i <= colCount; i++) {
                String val = rs.getString(i);
                row.add(val == null ? "NULL" : val);
            }
            rows.add(row);
        }
        return new SandboxDtos.ResultTable(columns, rows, truncated);
    }

    public SandboxDtos.SqlErrorInfo extractSqlError(SQLException e, String sourceCode) {
        String sqlState = e.getSQLState();
        String message = e.getMessage();
        String detail = null;
        String hint = null;
        Integer position = null;
        Integer line = null;
        Integer column = null;

        Throwable cause = e;
        while (cause != null) {
            if (cause instanceof PSQLException psql && psql.getServerErrorMessage() != null) {
                ServerErrorMessage sem = psql.getServerErrorMessage();
                if (sem.getSQLState() != null) sqlState = sem.getSQLState();
                if (sem.getMessage() != null) message = sem.getMessage();
                detail = sem.getDetail();
                hint = sem.getHint();
                if (sem.getPosition() > 0) {
                    position = sem.getPosition();
                    int[] lc = offsetToLineColumn(sourceCode, position);
                    line = lc[0];
                    column = lc[1];
                }
                break;
            }
            cause = cause.getCause();
        }

        return new SandboxDtos.SqlErrorInfo(sqlState, message, detail, hint, position, line, column);
    }

    public static int[] offsetToLineColumn(String code, int oneBasedPos) {
        if (code == null || oneBasedPos <= 1) {
            return new int[]{1, 1};
        }
        int line = 1;
        int col = 1;
        int limit = Math.min(oneBasedPos - 1, code.length());
        for (int i = 0; i < limit; i++) {
            if (code.charAt(i) == '\n') {
                line++;
                col = 1;
            } else {
                col++;
            }
        }
        return new int[]{line, col};
    }

    public int getQueryTimeoutSeconds() {
        return Math.max(4, (props.getStatementTimeoutMs() / 1000) + 1);
    }
}
