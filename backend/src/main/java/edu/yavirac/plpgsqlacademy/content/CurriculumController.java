package edu.yavirac.plpgsqlacademy.content;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import edu.yavirac.plpgsqlacademy.auth.Role;
import edu.yavirac.plpgsqlacademy.auth.User;
import edu.yavirac.plpgsqlacademy.progress.UserProgressEntity;
import edu.yavirac.plpgsqlacademy.progress.UserProgressRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class CurriculumController {

    private final ModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final LessonStepRepository stepRepository;
    private final ChallengeRepository challengeRepository;
    private final TestCaseRepository testCaseRepository;
    private final UserProgressRepository progressRepository;
    private final ObjectMapper objectMapper;

    public CurriculumController(
            ModuleRepository moduleRepository,
            LessonRepository lessonRepository,
            LessonStepRepository stepRepository,
            ChallengeRepository challengeRepository,
            TestCaseRepository testCaseRepository,
            UserProgressRepository progressRepository,
            ObjectMapper objectMapper
    ) {
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.stepRepository = stepRepository;
        this.challengeRepository = challengeRepository;
        this.testCaseRepository = testCaseRepository;
        this.progressRepository = progressRepository;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/modules")
    @Transactional(readOnly = true)
    public List<CurriculumDtos.ModuleWithLessonsDto> listModules(@AuthenticationPrincipal User user) {
        List<ModuleEntity> modules = moduleRepository.findByPublishedTrueOrderByOrderIndexAsc();
        List<LessonEntity> allLessons = lessonRepository.findAllByOrderByModuleOrderIndexAscOrderIndexAsc();
        Map<Long, UserProgressEntity> progressByLesson = progressRepository.findByUserId(user.getId())
                .stream()
                .collect(Collectors.toMap(p -> p.getLesson().getId(), Function.identity()));

        Set<Long> unlockedIds = computeUnlockedLessonIds(user, allLessons, progressByLesson);

        Map<Long, List<LessonEntity>> lessonsByModule = allLessons.stream()
                .collect(Collectors.groupingBy(l -> l.getModule().getId(), LinkedHashMap::new, Collectors.toList()));

        List<CurriculumDtos.ModuleWithLessonsDto> result = new ArrayList<>();
        for (ModuleEntity mod : modules) {
            List<LessonEntity> modLessons = lessonsByModule.getOrDefault(mod.getId(), List.of());
            List<CurriculumDtos.LessonSummaryDto> summaries = new ArrayList<>();
            int completedCount = 0;
            int scoreSum = 0;

            for (LessonEntity l : modLessons) {
                UserProgressEntity p = progressByLesson.get(l.getId());
                boolean completed = p != null && p.isCompleted();
                int bestScore = p != null ? p.getBestScore() : 0;
                int highestStage = p != null ? p.getHighestStage() : 1;
                if (completed) completedCount++;
                scoreSum += bestScore;

                summaries.add(new CurriculumDtos.LessonSummaryDto(
                        l.getId(),
                        l.getSlug(),
                        l.getOrderIndex(),
                        l.getTitle(),
                        l.getObjective(),
                        l.getEstimatedMinutes(),
                        unlockedIds.contains(l.getId()),
                        highestStage,
                        completed,
                        bestScore
                ));
            }

            int masteryPct = modLessons.isEmpty() ? 0 : (int) Math.round(scoreSum / (double) modLessons.size());
            result.add(new CurriculumDtos.ModuleWithLessonsDto(
                    mod.getId(),
                    mod.getCode(),
                    mod.getOrderIndex(),
                    mod.getTitle(),
                    mod.getLevel(),
                    mod.getDescription(),
                    mod.getIcon(),
                    completedCount,
                    modLessons.size(),
                    masteryPct,
                    summaries
            ));
        }
        return result;
    }

    @GetMapping("/lessons/{slug}")
    @Transactional(readOnly = true)
    public CurriculumDtos.LessonDetailDto getLesson(
            @AuthenticationPrincipal User user,
            @PathVariable String slug
    ) {
        LessonEntity lesson = lessonRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lección no encontrada."));

        List<LessonEntity> allLessons = lessonRepository.findAllByOrderByModuleOrderIndexAscOrderIndexAsc();
        Map<Long, UserProgressEntity> progressByLesson = progressRepository.findByUserId(user.getId())
                .stream()
                .collect(Collectors.toMap(p -> p.getLesson().getId(), Function.identity()));

        Set<Long> unlocked = computeUnlockedLessonIds(user, allLessons, progressByLesson);
        if (!unlocked.contains(lesson.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Completa la lección anterior para desbloquear esta lección.");
        }

        String nextSlug = null;
        for (int i = 0; i < allLessons.size(); i++) {
            if (allLessons.get(i).getId().equals(lesson.getId()) && i + 1 < allLessons.size()) {
                nextSlug = allLessons.get(i + 1).getSlug();
                break;
            }
        }

        UserProgressEntity progress = progressByLesson.get(lesson.getId());
        int highestStage = user.getRole() == Role.TEACHER
                ? 5
                : (progress != null ? progress.getHighestStage() : 1);
        boolean completed = progress != null && progress.isCompleted();
        int bestScore = progress != null ? progress.getBestScore() : 0;

        List<CurriculumDtos.StepDto> steps = stepRepository.findByLessonIdOrderByStageNumberAsc(lesson.getId())
                .stream()
                .map(s -> new CurriculumDtos.StepDto(
                        s.getId(),
                        s.getStageNumber(),
                        s.getStageType(),
                        s.getTitle(),
                        parseJson(s.getContentJson())
                ))
                .toList();

        CurriculumDtos.ChallengeDetailDto challengeDto = challengeRepository.findByLessonId(lesson.getId())
                .map(ch -> {
                    List<CurriculumDtos.PublicTestCaseDto> tcs = testCaseRepository
                            .findByChallengeIdOrderByOrderIndexAsc(ch.getId())
                            .stream()
                            .map(tc -> new CurriculumDtos.PublicTestCaseDto(
                                    tc.getId(),
                                    tc.getOrderIndex(),
                                    tc.isHidden() && user.getRole() != Role.TEACHER
                                            ? "Caso de prueba oculto (caso límite)"
                                            : tc.getDescription(),
                                    tc.getWeight(),
                                    tc.isHidden()
                            ))
                            .toList();
                    return new CurriculumDtos.ChallengeDetailDto(
                            ch.getId(),
                            ch.getChallengeType(),
                            ch.getTitle(),
                            ch.getPrompt(),
                            ch.getStarterCode(),
                            ch.getSetupSql(),
                            ch.getMaxScore(),
                            user.getRole() == Role.TEACHER ? ch.getSolutionReference() : null,
                            tcs
                    );
                })
                .orElse(null);

        ModuleEntity mod = lesson.getModule();
        return new CurriculumDtos.LessonDetailDto(
                lesson.getId(),
                mod.getId(),
                mod.getCode(),
                mod.getTitle(),
                mod.getLevel(),
                lesson.getSlug(),
                lesson.getOrderIndex(),
                lesson.getTitle(),
                lesson.getObjective(),
                lesson.getEstimatedMinutes(),
                highestStage,
                completed,
                bestScore,
                nextSlug,
                steps,
                challengeDto
        );
    }

    @PostMapping("/lessons/{lessonId}/stages/{stageNumber}/complete")
    @Transactional
    public CurriculumDtos.StageProgressResponse completeStage(
            @AuthenticationPrincipal User user,
            @PathVariable Long lessonId,
            @PathVariable Integer stageNumber
    ) {
        if (stageNumber < 1 || stageNumber > 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Solo las etapas 1 a 4 se completan directamente; la etapa 5 se completa aprobando el reto.");
        }

        LessonEntity lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lección no encontrada."));

        UserProgressEntity progress = progressRepository.findByUserIdAndLessonId(user.getId(), lessonId)
                .orElseGet(() -> {
                    UserProgressEntity p = new UserProgressEntity();
                    p.setUser(user);
                    p.setLesson(lesson);
                    p.setHighestStage(1);
                    return p;
                });

        int nextUnlockedStage = Math.min(5, Math.max(progress.getHighestStage(), stageNumber + 1));
        progress.setHighestStage(nextUnlockedStage);
        progress.setUpdatedAt(Instant.now());
        progressRepository.save(progress);

        return new CurriculumDtos.StageProgressResponse(lessonId, progress.getHighestStage(), progress.isCompleted());
    }

    private Set<Long> computeUnlockedLessonIds(
            User user,
            List<LessonEntity> allLessons,
            Map<Long, UserProgressEntity> progressByLesson
    ) {
        Set<Long> unlocked = new HashSet<>();
        if (user.getRole() == Role.TEACHER) {
            allLessons.forEach(l -> unlocked.add(l.getId()));
            return unlocked;
        }
        boolean previousCompleted = true;
        for (LessonEntity lesson : allLessons) {
            if (previousCompleted) {
                unlocked.add(lesson.getId());
            }
            UserProgressEntity p = progressByLesson.get(lesson.getId());
            previousCompleted = p != null && p.isCompleted();
        }
        return unlocked;
    }

    private JsonNode parseJson(String raw) {
        try {
            return objectMapper.readTree(raw);
        } catch (Exception e) {
            return objectMapper.createObjectNode();
        }
    }
}
