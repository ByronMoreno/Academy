package edu.yavirac.plpgsqlacademy.sandbox;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class SandboxDtos {

    private SandboxDtos() {}

    public record ExecuteRequest(
            @NotBlank String code,
            String setupSql,
            Long lessonId
    ) {}

    public record ResultTable(
            List<String> columns,
            List<List<String>> rows,
            boolean truncated
    ) {}

    public record SqlErrorInfo(
            String sqlState,
            String message,
            String detail,
            String hint,
            Integer position,
            Integer line,
            Integer column
    ) {}

    public record AdaptiveTip(
            String category,
            String title,
            String explanation,
            String syntaxExample,
            String nextStepHint,
            long occurrences,
            boolean escalated
    ) {}

    public record ExecuteResponse(
            boolean success,
            long executionMs,
            List<String> notices,
            List<ResultTable> resultTables,
            SqlErrorInfo error,
            AdaptiveTip adaptiveTip
    ) {}

    public record SubmitChallengeRequest(
            @NotBlank String code
    ) {}

    public record TestCaseResult(
            Long testCaseId,
            String description,
            boolean hidden,
            boolean passed,
            int weight,
            String detail
    ) {}

    public record SubmitChallengeResponse(
            UUID submissionId,
            boolean passed,
            int score,
            int maxScore,
            long executionMs,
            List<String> notices,
            SqlErrorInfo error,
            List<TestCaseResult> testResults,
            AdaptiveTip adaptiveTip,
            boolean lessonCompleted
    ) {}

    public record SubmissionHistoryItem(
            UUID id,
            boolean passed,
            int score,
            long executionMs,
            String sqlState,
            String errorCategory,
            String errorMessage,
            String submittedCode,
            Instant createdAt
    ) {}
}
