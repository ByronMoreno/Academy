package edu.yavirac.plpgsqlacademy.common;

import edu.yavirac.plpgsqlacademy.sandbox.SandboxExecutorService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final DataSource appDataSource;
    private final SandboxExecutorService sandboxExecutor;

    public HealthController(DataSource appDataSource, SandboxExecutorService sandboxExecutor) {
        this.appDataSource = appDataSource;
        this.sandboxExecutor = sandboxExecutor;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        boolean appDbOk = false;
        try (Connection c = appDataSource.getConnection()) {
            appDbOk = c.isValid(2);
        } catch (Exception ignored) {
            appDbOk = false;
        }
        boolean sandboxOk = sandboxExecutor.isHealthy();
        return Map.of(
                "status", (appDbOk && sandboxOk) ? "UP" : "DEGRADED",
                "appDb", appDbOk ? "UP" : "DOWN",
                "sandboxDb", sandboxOk ? "UP" : "DOWN"
        );
    }
}
