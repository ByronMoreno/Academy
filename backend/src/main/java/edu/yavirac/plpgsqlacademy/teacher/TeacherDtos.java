package edu.yavirac.plpgsqlacademy.teacher;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class TeacherDtos {

    private TeacherDtos() {}

    public record ModuleMasteryDto(
            Long moduleId,
            String code,
            String title,
            String level,
            int averageMasteryPct,
            int studentsStarted,
            int studentsCompleted
    ) {}

    public record LearningAlertDto(
            String severity,
            String title,
            String detail
    ) {}

    public record StudentSummaryDto(
            UUID studentId,
            String fullName,
            String email,
            int completedLessons,
            int totalLessons,
            int progressPct,
            int averageScore,
            int totalAttempts,
            Instant lastActivity
    ) {}

    public record DashboardResponse(
            long totalStudents,
            int averageProgressPct,
            int averageMasteryPct,
            long totalSubmissions,
            List<ModuleMasteryDto> moduleMasteries,
            List<LearningAlertDto> alerts,
            List<StudentSummaryDto> students
    ) {}

    public record RecentSubmissionDto(
            UUID id,
            String studentName,
            String studentEmail,
            Long challengeId,
            String challengeTitle,
            boolean passed,
            int score,
            String sqlState,
            String errorCategory,
            String errorMessage,
            String submittedCode,
            Instant createdAt
    ) {}

    public record TeacherChallengeItem(
            Long id,
            Long lessonId,
            String lessonTitle,
            String moduleCode,
            String challengeType,
            String title,
            String prompt,
            String starterCode,
            String setupSql,
            Integer maxScore,
            int testCasesCount
    ) {}

    public record UpdateChallengeRequest(
            @NotBlank String title,
            @NotBlank String prompt,
            @NotBlank String starterCode,
            String setupSql
    ) {}

    public record CreateTestCaseRequest(
            @NotBlank String description,
            @NotBlank String checkType,
            String verificationSql,
            String expectedValue,
            @NotNull Integer weight,
            boolean hidden
    ) {}
}
