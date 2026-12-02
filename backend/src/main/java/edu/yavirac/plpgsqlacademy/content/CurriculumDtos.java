package edu.yavirac.plpgsqlacademy.content;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

public final class CurriculumDtos {

    private CurriculumDtos() {}

    public record LessonSummaryDto(
            Long id,
            String slug,
            Integer orderIndex,
            String title,
            String objective,
            Integer estimatedMinutes,
            boolean unlocked,
            Integer highestStage,
            boolean completed,
            Integer bestScore
    ) {}

    public record ModuleWithLessonsDto(
            Long id,
            String code,
            Integer orderIndex,
            String title,
            String level,
            String description,
            String icon,
            int completedLessons,
            int totalLessons,
            int masteryPercent,
            List<LessonSummaryDto> lessons
    ) {}

    public record StepDto(
            Long id,
            Integer stageNumber,
            String stageType,
            String title,
            JsonNode content
    ) {}

    public record PublicTestCaseDto(
            Long id,
            Integer orderIndex,
            String description,
            Integer weight,
            boolean hidden
    ) {}

    public record ChallengeDetailDto(
            Long id,
            String challengeType,
            String title,
            String prompt,
            String starterCode,
            String setupSql,
            Integer maxScore,
            String solutionReference,
            List<PublicTestCaseDto> testCases
    ) {}

    public record LessonDetailDto(
            Long id,
            Long moduleId,
            String moduleCode,
            String moduleTitle,
            String moduleLevel,
            String slug,
            Integer orderIndex,
            String title,
            String objective,
            Integer estimatedMinutes,
            Integer highestStage,
            boolean completed,
            Integer bestScore,
            String nextLessonSlug,
            List<StepDto> steps,
            ChallengeDetailDto challenge
    ) {}

    public record StageProgressResponse(
            Long lessonId,
            Integer highestStage,
            boolean completed
    ) {}
}
