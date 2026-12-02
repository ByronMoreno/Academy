package edu.yavirac.plpgsqlacademy.sandbox;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AdaptiveRuleEngineTest {

    private final AdaptiveRuleEngine engine = new AdaptiveRuleEngine();

    @Test
    void detectsMissingReturnAndEscalatesOnRepeat() {
        var err = new SandboxDtos.SqlErrorInfo(
                "2F005", "control reached end of function without RETURN", null, null, null, 7, 1
        );
        var first = engine.diagnoseError(err, "FUNCTION", 0);
        assertThat(first.category()).isEqualTo("MISSING_RETURN");
        assertThat(first.tip().escalated()).isFalse();
        assertThat(first.tip().occurrences()).isEqualTo(1);

        var second = engine.diagnoseError(err, "FUNCTION", 1);
        assertThat(second.tip().escalated()).isTrue();
        assertThat(second.tip().occurrences()).isEqualTo(2);
    }

    @Test
    void detectsSelectWithoutIntoBeforeGenericSyntax() {
        var err = new SandboxDtos.SqlErrorInfo(
                "42601", "query has no destination for result data", null, "If you want to discard the results of a SELECT, use PERFORM instead.", null, 5, 5
        );
        var diag = engine.diagnoseError(err, "ANONYMOUS_BLOCK", 0);
        assertThat(diag.category()).isEqualTo("SELECT_WITHOUT_INTO");
    }

    @Test
    void detectsTriggerNewOldMisuse() {
        var err = new SandboxDtos.SqlErrorInfo(
                "55000", "record \"new\" is not assigned yet", null, null, null, 4, 1
        );
        var diag = engine.diagnoseError(err, "TRIGGER", 2);
        assertThat(diag.category()).isEqualTo("TRIGGER_RECORD_MISUSE");
        assertThat(diag.tip().escalated()).isTrue();
    }

    @Test
    void detectsStatementTimeoutAsInfiniteLoop() {
        var err = new SandboxDtos.SqlErrorInfo(
                "57014", "canceling statement due to statement timeout", null, null, null, null, null
        );
        var diag = engine.diagnoseError(err, "ANONYMOUS_BLOCK", 0);
        assertThat(diag.category()).isEqualTo("TIMEOUT_INFINITE_LOOP");
    }
}
