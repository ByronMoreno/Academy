package edu.yavirac.plpgsqlacademy.sandbox;

import edu.yavirac.plpgsqlacademy.auth.JwtService;
import edu.yavirac.plpgsqlacademy.auth.Role;
import edu.yavirac.plpgsqlacademy.auth.User;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class SandboxAndAuthUtilsTest {

    @Test
    void valuesEqualNormalizesNumericAndBooleans() {
        assertThat(ChallengeGraderService.valuesEqual("15.00", "15")).isTrue();
        assertThat(ChallengeGraderService.valuesEqual("0.00", "0")).isTrue();
        assertThat(ChallengeGraderService.valuesEqual("t", "true")).isTrue();
        assertThat(ChallengeGraderService.valuesEqual("PR-01|Teclado", "pr-01|teclado")).isTrue();
        assertThat(ChallengeGraderService.valuesEqual("15.01", "15.00")).isFalse();
    }

    @Test
    void offsetToLineColumnComputesExactCoordinates() {
        String sql = "DO $$\nDECLARE\n    v_x INT;\nBEGIN\nEND $$;";
        int pos = sql.indexOf("v_x") + 1; // 1-based
        int[] lc = SandboxExecutorService.offsetToLineColumn(sql, pos);
        assertThat(lc).containsExactly(3, 5);
    }

    @Test
    void jwtServiceGeneratesAndParsesUserToken() {
        JwtService jwt = new JwtService("test-secret-key-for-plpgsql-academy-unit-tests-2026", 3600_000L);
        User u = new User();
        u.setId(UUID.randomUUID());
        u.setEmail("ana@yavirac.edu.ec");
        u.setFullName("Ana Gómez");
        u.setRole(Role.STUDENT);

        String token = jwt.generateToken(u);
        assertThat(jwt.extractUserId(token)).isEqualTo(u.getId());
        assertThat(jwt.parseToken(token).get("role", String.class)).isEqualTo("STUDENT");
    }
}
