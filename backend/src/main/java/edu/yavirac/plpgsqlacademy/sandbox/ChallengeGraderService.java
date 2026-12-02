package edu.yavirac.plpgsqlacademy.sandbox;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import edu.yavirac.plpgsqlacademy.auth.User;
import edu.yavirac.plpgsqlacademy.content.ChallengeEntity;
import edu.yavirac.plpgsqlacademy.content.ChallengeRepository;
import edu.yavirac.plpgsqlacademy.content.TestCaseEntity;
import edu.yavirac.plpgsqlacademy.content.TestCaseRepository;
import edu.yavirac.plpgsqlacademy.progress.SubmissionEntity;
import edu.yavirac.plpgsqlacademy.progress.SubmissionRepository;
import edu.yavirac.plpgsqlacademy.progress.UserProgressEntity;
import edu.yavirac.plpgsqlacademy.progress.UserProgressRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class ChallengeGraderService {

    private final ChallengeRepository challengeRepository;
    private final TestCaseRepository testCaseRepository;
    private final SubmissionRepository submissionRepository;
    private final UserProgressRepository userProgressRepository;
    private final SandboxExecutorService sandboxExecutor;
    private final AdaptiveRuleEngine adaptiveRuleEngine;
    private final ObjectMapper objectMapper;

    public ChallengeGraderService(
            ChallengeRepository challengeRepository,
            TestCaseRepository testCaseRepository,
            SubmissionRepository submissionRepository,
            UserProgressRepository userProgressRepository,
            SandboxExecutorService sandboxExecutor,
            AdaptiveRuleEngine adaptiveRuleEngine,
            ObjectMapper objectMapper
    ) {
        this.challengeRepository = challengeRepository;
        this.testCaseRepository = testCaseRepository;
        this.submissionRepository = submissionRepository;
        this.userProgressRepository = userProgressRepository;
        this.sandboxExecutor = sandboxExecutor;
        this.adaptiveRuleEngine = adaptiveRuleEngine;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public SandboxDtos.SubmitChallengeResponse gradeSubmission(User user, Long challengeId, String submittedCode) {
        ChallengeEntity challenge = challengeRepository.findById(challengeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reto no encontrado."));
        List<TestCaseEntity> testCases = testCaseRepository.findByChallengeIdOrderByOrderIndexAsc(challengeId);

        record GradeRun(
                SandboxExecutorService.RawExecutionResult execResult,
                List<SandboxDtos.TestCaseResult> testResults
        ) {}

        GradeRun run = sandboxExecutor.runInEphemeralSchema(
                challenge.getSetupSql(),
                submittedCode,
                (conn, execResult) -> {
                    List<SandboxDtos.TestCaseResult> results = new ArrayList<>();
                    if (!execResult.success() || conn == null) {
                        for (TestCaseEntity tc : testCases) {
                            results.add(new SandboxDtos.TestCaseResult(
                                    tc.getId(),
                                    tc.isHidden() ? "Caso de prueba oculto" : tc.getDescription(),
                                    tc.isHidden(),
                                    false,
                                    tc.getWeight(),
                                    "No ejecutado debido a un error en tu código."
                            ));
                        }
                        return new GradeRun(execResult, results);
                    }

                    for (TestCaseEntity tc : testCases) {
                        results.add(evaluateTestCase(conn, tc, execResult.notices()));
                    }
                    return new GradeRun(execResult, results);
                }
        );

        int totalWeight = testCases.stream().mapToInt(TestCaseEntity::getWeight).sum();
        int earnedWeight = run.testResults().stream()
                .filter(SandboxDtos.TestCaseResult::passed)
                .mapToInt(SandboxDtos.TestCaseResult::weight)
                .sum();
        int score = totalWeight > 0
                ? (int) Math.round((earnedWeight * (double) challenge.getMaxScore()) / totalWeight)
                : (run.execResult().success() ? challenge.getMaxScore() : 0);

        boolean allPassed = run.execResult().success()
                && !run.testResults().isEmpty()
                && run.testResults().stream().allMatch(SandboxDtos.TestCaseResult::passed);

        // Diagnóstico adaptativo basado exclusivamente en PostgreSQL (SQLSTATE + intentos repetidos)
        AdaptiveRuleEngine.Diagnosis diagnosis = null;
        if (!run.execResult().success() && run.execResult().error() != null) {
            AdaptiveRuleEngine.Diagnosis initial = adaptiveRuleEngine.diagnoseError(
                    run.execResult().error(), challenge.getChallengeType(), 0L);
            long prevCount = initial != null
                    ? submissionRepository.countByUserIdAndErrorCategory(user.getId(), initial.category())
                    : 0L;
            diagnosis = adaptiveRuleEngine.diagnoseError(
                    run.execResult().error(), challenge.getChallengeType(), prevCount);
        } else if (!allPassed) {
            String firstFail = run.testResults().stream()
                    .filter(r -> !r.passed())
                    .map(r -> r.description() + " (" + r.detail() + ")")
                    .findFirst()
                    .orElse("Revisa los requisitos del reto.");
            long prevLogicFails = submissionRepository.countByUserIdAndErrorCategory(user.getId(), "LOGIC_TEST_FAILURE");
            diagnosis = adaptiveRuleEngine.diagnoseFailedTests(challenge.getChallengeType(), firstFail, prevLogicFails);
        }

        // Persistir entrega
        SubmissionEntity submission = new SubmissionEntity();
        submission.setUser(user);
        submission.setChallenge(challenge);
        submission.setSubmittedCode(submittedCode);
        submission.setPassed(allPassed);
        submission.setScore(score);
        submission.setExecutionMs(run.execResult().executionMs());
        if (run.execResult().error() != null) {
            submission.setSqlState(run.execResult().error().sqlState());
            submission.setErrorMessage(run.execResult().error().message());
        }
        if (diagnosis != null) {
            submission.setErrorCategory(diagnosis.category());
            submission.setAdaptiveTipJson(toJson(diagnosis.tip()));
        }
        submission.setNoticesJson(toJson(run.execResult().notices()));
        submission.setTestResultsJson(toJson(run.testResults()));
        submission = submissionRepository.save(submission);

        // Actualizar progreso del estudiante
        UserProgressEntity progress = userProgressRepository
                .findByUserIdAndLessonId(user.getId(), challenge.getLesson().getId())
                .orElseGet(() -> {
                    UserProgressEntity p = new UserProgressEntity();
                    p.setUser(user);
                    p.setLesson(challenge.getLesson());
                    p.setHighestStage(5);
                    return p;
                });
        progress.setHighestStage(5);
        progress.setAttemptsCount(progress.getAttemptsCount() + 1);
        if (score > progress.getBestScore()) {
            progress.setBestScore(score);
        }
        if (allPassed && !progress.isCompleted()) {
            progress.setCompleted(true);
            progress.setCompletedAt(Instant.now());
        }
        progress.setUpdatedAt(Instant.now());
        userProgressRepository.save(progress);

        return new SandboxDtos.SubmitChallengeResponse(
                submission.getId(),
                allPassed,
                score,
                challenge.getMaxScore(),
                run.execResult().executionMs(),
                run.execResult().notices(),
                run.execResult().error(),
                run.testResults(),
                diagnosis != null ? diagnosis.tip() : null,
                progress.isCompleted()
        );
    }

    private SandboxDtos.TestCaseResult evaluateTestCase(
            Connection conn,
            TestCaseEntity tc,
            List<String> notices
    ) {
        String label = tc.isHidden() ? "Caso de prueba oculto (caso límite)" : tc.getDescription();
        try {
            return switch (tc.getCheckType()) {
                case "NOTICE_CONTAINS" -> {
                    String expected = tc.getExpectedValue().trim().toLowerCase(Locale.ROOT);
                    boolean ok = notices.stream()
                            .anyMatch(n -> n.toLowerCase(Locale.ROOT).contains(expected));
                    String detail = ok
                            ? "Salida NOTICE verificada correctamente."
                            : (tc.isHidden()
                                ? "El mensaje RAISE NOTICE esperado no coincidió."
                                : "No se encontró '" + tc.getExpectedValue() + "' en los mensajes RAISE NOTICE.");
                    yield new SandboxDtos.TestCaseResult(tc.getId(), label, tc.isHidden(), ok, tc.getWeight(), detail);
                }
                case "NOTICE_REGEX" -> {
                    Pattern pat = Pattern.compile(tc.getExpectedValue(), Pattern.CASE_INSENSITIVE);
                    boolean ok = notices.stream().anyMatch(n -> pat.matcher(n).find());
                    String detail = ok ? "Patrón NOTICE validado." : "Ningún RAISE NOTICE coincide con el formato esperado.";
                    yield new SandboxDtos.TestCaseResult(tc.getId(), label, tc.isHidden(), ok, tc.getWeight(), detail);
                }
                case "CATALOG_EXISTS", "SQL_EQUALS" -> {
                    String actual = executeScalarLastResultSet(conn, tc.getVerificationSql());
                    boolean ok = valuesEqual(actual, tc.getExpectedValue());
                    String detail = ok
                            ? "Valor verificado correctamente."
                            : (tc.isHidden()
                                ? "El resultado en el caso límite no coincidió con lo esperado."
                                : "Esperado: " + tc.getExpectedValue() + " | Obtenido: " + (actual == null ? "NULL" : actual));
                    yield new SandboxDtos.TestCaseResult(tc.getId(), label, tc.isHidden(), ok, tc.getWeight(), detail);
                }
                case "SQL_ROWS_COUNT" -> {
                    int count = executeRowCountLastResultSet(conn, tc.getVerificationSql());
                    int expectedCount = Integer.parseInt(tc.getExpectedValue().trim());
                    boolean ok = count == expectedCount;
                    String detail = ok
                            ? "Cantidad de filas exacta (" + count + ")."
                            : (tc.isHidden()
                                ? "La cantidad de filas devueltas en el caso límite no coincide."
                                : "Esperadas " + expectedCount + " filas | Obtenidas: " + count);
                    yield new SandboxDtos.TestCaseResult(tc.getId(), label, tc.isHidden(), ok, tc.getWeight(), detail);
                }
                case "SQL_THROWS_STATE" -> {
                    try {
                        executeScalarLastResultSet(conn, tc.getVerificationSql());
                        yield new SandboxDtos.TestCaseResult(
                                tc.getId(), label, tc.isHidden(), false, tc.getWeight(),
                                "Se esperaba que PostgreSQL lanzara una excepción (" + tc.getExpectedValue() + "), pero la operación se permitió sin error."
                        );
                    } catch (SQLException expectedEx) {
                        String actualState = expectedEx.getSQLState();
                        boolean ok = tc.getExpectedValue().trim().equalsIgnoreCase(actualState);
                        String detail = ok
                                ? "Excepción controlada correctamente (SQLSTATE " + actualState + ")."
                                : "Se lanzó SQLSTATE " + actualState + " pero se esperaba " + tc.getExpectedValue();
                        yield new SandboxDtos.TestCaseResult(tc.getId(), label, tc.isHidden(), ok, tc.getWeight(), detail);
                    }
                }
                default -> new SandboxDtos.TestCaseResult(
                        tc.getId(), label, tc.isHidden(), false, tc.getWeight(),
                        "Tipo de verificación no soportado: " + tc.getCheckType()
                );
            };
        } catch (SQLException e) {
            String msg = tc.isHidden()
                    ? "Error SQL durante la prueba límite (" + e.getSQLState() + ")."
                    : "Error SQL al verificar (" + e.getSQLState() + "): " + e.getMessage();
            return new SandboxDtos.TestCaseResult(tc.getId(), label, tc.isHidden(), false, tc.getWeight(), msg);
        }
    }

    private String executeScalarLastResultSet(Connection conn, String sql) throws SQLException {
        try (Statement st = conn.createStatement()) {
            st.setQueryTimeout(sandboxExecutor.getQueryTimeoutSeconds());
            boolean hasRs = st.execute(sql);
            String lastScalar = null;
            while (true) {
                if (hasRs) {
                    try (ResultSet rs = st.getResultSet()) {
                        if (rs.next()) {
                            lastScalar = rs.getString(1);
                        } else {
                            lastScalar = null;
                        }
                    }
                } else if (st.getUpdateCount() == -1) {
                    break;
                }
                hasRs = st.getMoreResults();
            }
            return lastScalar;
        }
    }

    private int executeRowCountLastResultSet(Connection conn, String sql) throws SQLException {
        try (Statement st = conn.createStatement()) {
            st.setQueryTimeout(sandboxExecutor.getQueryTimeoutSeconds());
            boolean hasRs = st.execute(sql);
            int lastCount = 0;
            while (true) {
                if (hasRs) {
                    int c = 0;
                    try (ResultSet rs = st.getResultSet()) {
                        while (rs.next()) c++;
                    }
                    lastCount = c;
                } else if (st.getUpdateCount() == -1) {
                    break;
                }
                hasRs = st.getMoreResults();
            }
            return lastCount;
        }
    }

    public static boolean valuesEqual(String actual, String expected) {
        if (actual == null && expected == null) return true;
        if (actual == null || expected == null) return false;
        String a = actual.trim();
        String e = expected.trim();
        if (a.equalsIgnoreCase(e)) return true;

        // Normalizar booleanos de PostgreSQL ('t'/'f' vs 'true'/'false')
        if (("t".equalsIgnoreCase(a) && "true".equalsIgnoreCase(e))
                || ("f".equalsIgnoreCase(a) && "false".equalsIgnoreCase(e))) {
            return true;
        }
        // Normalizar valores numéricos (15.00 == 15)
        try {
            return new BigDecimal(a).compareTo(new BigDecimal(e)) == 0;
        } catch (NumberFormatException ignored) {
            return false;
        }
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }
}
