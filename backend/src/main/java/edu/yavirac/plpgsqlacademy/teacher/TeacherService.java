package edu.yavirac.plpgsqlacademy.teacher;

import edu.yavirac.plpgsqlacademy.auth.Role;
import edu.yavirac.plpgsqlacademy.auth.User;
import edu.yavirac.plpgsqlacademy.auth.UserRepository;
import edu.yavirac.plpgsqlacademy.content.*;
import edu.yavirac.plpgsqlacademy.progress.SubmissionEntity;
import edu.yavirac.plpgsqlacademy.progress.SubmissionRepository;
import edu.yavirac.plpgsqlacademy.progress.UserProgressEntity;
import edu.yavirac.plpgsqlacademy.progress.UserProgressRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TeacherService {

    private final UserRepository userRepository;
    private final ModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final ChallengeRepository challengeRepository;
    private final TestCaseRepository testCaseRepository;
    private final UserProgressRepository progressRepository;
    private final SubmissionRepository submissionRepository;

    public TeacherService(
            UserRepository userRepository,
            ModuleRepository moduleRepository,
            LessonRepository lessonRepository,
            ChallengeRepository challengeRepository,
            TestCaseRepository testCaseRepository,
            UserProgressRepository progressRepository,
            SubmissionRepository submissionRepository
    ) {
        this.userRepository = userRepository;
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.challengeRepository = challengeRepository;
        this.testCaseRepository = testCaseRepository;
        this.progressRepository = progressRepository;
        this.submissionRepository = submissionRepository;
    }

    @Transactional(readOnly = true)
    public TeacherDtos.DashboardResponse getDashboard() {
        List<User> students = userRepository.findByRoleOrderByFullNameAsc(Role.STUDENT);
        List<ModuleEntity> modules = moduleRepository.findByPublishedTrueOrderByOrderIndexAsc();
        List<LessonEntity> lessons = lessonRepository.findAllByOrderByModuleOrderIndexAscOrderIndexAsc();
        int totalLessons = lessons.size();

        List<UUID> studentIds = students.stream().map(User::getId).toList();
        List<UserProgressEntity> allProgress = studentIds.isEmpty()
                ? List.of()
                : progressRepository.findAllByUserIdIn(studentIds);

        Map<UUID, List<UserProgressEntity>> progressByUser = allProgress.stream()
                .collect(Collectors.groupingBy(p -> p.getUser().getId()));

        List<TeacherDtos.StudentSummaryDto> studentSummaries = new ArrayList<>();
        int sumProgressPct = 0;
        int sumMasteryPct = 0;

        for (User s : students) {
            List<UserProgressEntity> up = progressByUser.getOrDefault(s.getId(), List.of());
            int completed = (int) up.stream().filter(UserProgressEntity::isCompleted).count();
            int pct = totalLessons > 0 ? (int) Math.round((completed * 100.0) / totalLessons) : 0;
            int totalScore = up.stream().mapToInt(UserProgressEntity::getBestScore).sum();
            int avgScore = totalLessons > 0 ? (int) Math.round(totalScore / (double) totalLessons) : 0;
            int attempts = up.stream().mapToInt(UserProgressEntity::getAttemptsCount).sum();
            Instant lastAct = up.stream()
                    .map(UserProgressEntity::getUpdatedAt)
                    .filter(Objects::nonNull)
                    .max(Comparator.naturalOrder())
                    .orElse(s.getCreatedAt());

            sumProgressPct += pct;
            sumMasteryPct += avgScore;

            studentSummaries.add(new TeacherDtos.StudentSummaryDto(
                    s.getId(), s.getFullName(), s.getEmail(),
                    completed, totalLessons, pct, avgScore, attempts, lastAct
            ));
        }

        int avgProgress = students.isEmpty() ? 0 : (int) Math.round(sumProgressPct / (double) students.size());
        int avgMastery = students.isEmpty() ? 0 : (int) Math.round(sumMasteryPct / (double) students.size());

        // Dominio por módulo
        Map<Long, List<LessonEntity>> lessonsByModule = lessons.stream()
                .collect(Collectors.groupingBy(l -> l.getModule().getId()));
        List<TeacherDtos.ModuleMasteryDto> moduleMasteries = new ArrayList<>();
        List<TeacherDtos.LearningAlertDto> alerts = new ArrayList<>();

        for (ModuleEntity mod : modules) {
            List<LessonEntity> modLessons = lessonsByModule.getOrDefault(mod.getId(), List.of());
            Set<Long> modLessonIds = modLessons.stream().map(LessonEntity::getId).collect(Collectors.toSet());

            int startedCount = 0;
            int completedCount = 0;
            int modScoreSum = 0;

            for (User s : students) {
                List<UserProgressEntity> up = progressByUser.getOrDefault(s.getId(), List.of()).stream()
                        .filter(p -> modLessonIds.contains(p.getLesson().getId()))
                        .toList();
                if (!up.isEmpty()) startedCount++;
                long done = up.stream().filter(UserProgressEntity::isCompleted).count();
                if (!modLessons.isEmpty() && done == modLessons.size()) completedCount++;
                int sScore = up.stream().mapToInt(UserProgressEntity::getBestScore).sum();
                if (!modLessons.isEmpty()) {
                    modScoreSum += (int) Math.round(sScore / (double) modLessons.size());
                }
            }

            int modAvgMastery = students.isEmpty() ? 0 : (int) Math.round(modScoreSum / (double) students.size());
            moduleMasteries.add(new TeacherDtos.ModuleMasteryDto(
                    mod.getId(), mod.getCode(), mod.getTitle(), mod.getLevel(),
                    modAvgMastery, startedCount, completedCount
            ));

            if (!students.isEmpty() && modAvgMastery < 60 && startedCount > 0) {
                alerts.add(new TeacherDtos.LearningAlertDto(
                        "WARNING",
                        "Bajo dominio en " + mod.getTitle(),
                        "El dominio promedio es " + modAvgMastery + "% (" + completedCount + "/" + students.size() + " estudiantes completaron el módulo)."
                ));
            }
            if (!students.isEmpty() && startedCount < students.size()) {
                int pending = students.size() - startedCount;
                alerts.add(new TeacherDtos.LearningAlertDto(
                        "INFO",
                        pending + " estudiante(s) aún no inician " + mod.getCode(),
                        "Módulo: " + mod.getTitle() + "."
                ));
            }
        }

        // Alerta de patrones de error repetidos recientes
        List<SubmissionEntity> recentFailed = submissionRepository.findByPassedFalseOrderByCreatedAtDesc(PageRequest.of(0, 50));
        Map<String, Long> errorCounts = recentFailed.stream()
                .map(SubmissionEntity::getErrorCategory)
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(c -> c, Collectors.counting()));
        errorCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .filter(e -> e.getValue() >= 2)
                .ifPresent(top -> alerts.add(0, new TeacherDtos.LearningAlertDto(
                        "CRITICAL",
                        "Patrón de error frecuente detectado: " + top.getKey(),
                        "Se registraron " + top.getValue() + " intentos fallidos recientes con esta categoría en PostgreSQL."
                )));

        return new TeacherDtos.DashboardResponse(
                students.size(),
                avgProgress,
                avgMastery,
                submissionRepository.count(),
                moduleMasteries,
                alerts,
                studentSummaries
        );
    }

    @Transactional(readOnly = true)
    public List<TeacherDtos.RecentSubmissionDto> getRecentSubmissions(boolean onlyFailed, int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 100);
        List<SubmissionEntity> list = onlyFailed
                ? submissionRepository.findByPassedFalseOrderByCreatedAtDesc(PageRequest.of(0, safeLimit))
                : submissionRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, safeLimit));

        return list.stream()
                .map(s -> new TeacherDtos.RecentSubmissionDto(
                        s.getId(),
                        s.getUser().getFullName(),
                        s.getUser().getEmail(),
                        s.getChallenge().getId(),
                        s.getChallenge().getTitle(),
                        s.isPassed(),
                        s.getScore(),
                        s.getSqlState(),
                        s.getErrorCategory(),
                        s.getErrorMessage(),
                        s.getSubmittedCode(),
                        s.getCreatedAt()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public String exportGradesCsv() {
        List<User> students = userRepository.findByRoleOrderByFullNameAsc(Role.STUDENT);
        List<LessonEntity> lessons = lessonRepository.findAllByOrderByModuleOrderIndexAscOrderIndexAsc();
        List<UUID> ids = students.stream().map(User::getId).toList();
        Map<UUID, Map<Long, UserProgressEntity>> byUserLesson = new HashMap<>();
        if (!ids.isEmpty()) {
            for (UserProgressEntity p : progressRepository.findAllByUserIdIn(ids)) {
                byUserLesson
                        .computeIfAbsent(p.getUser().getId(), k -> new HashMap<>())
                        .put(p.getLesson().getId(), p);
            }
        }

        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF'); // BOM UTF-8 para Excel
        sb.append("Estudiante,Correo,Lecciones Completadas,Avance %,Promedio General");
        for (LessonEntity l : lessons) {
            sb.append(',').append(csvEscape(l.getModule().getCode() + " - " + l.getTitle()));
        }
        sb.append('\n');

        for (User s : students) {
            Map<Long, UserProgressEntity> map = byUserLesson.getOrDefault(s.getId(), Map.of());
            int completed = (int) map.values().stream().filter(UserProgressEntity::isCompleted).count();
            int pct = lessons.isEmpty() ? 0 : (int) Math.round((completed * 100.0) / lessons.size());
            int avg = lessons.isEmpty() ? 0 : (int) Math.round(
                    map.values().stream().mapToInt(UserProgressEntity::getBestScore).sum() / (double) lessons.size());

            sb.append(csvEscape(s.getFullName())).append(',')
                    .append(csvEscape(s.getEmail())).append(',')
                    .append(completed).append('/').append(lessons.size()).append(',')
                    .append(pct).append("%,")
                    .append(avg);
            for (LessonEntity l : lessons) {
                UserProgressEntity p = map.get(l.getId());
                sb.append(',').append(p != null ? p.getBestScore() : 0);
            }
            sb.append('\n');
        }
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public List<TeacherDtos.TeacherChallengeItem> listChallenges() {
        return challengeRepository.findAll().stream()
                .sorted(Comparator.comparing(c -> c.getLesson().getId()))
                .map(c -> new TeacherDtos.TeacherChallengeItem(
                        c.getId(),
                        c.getLesson().getId(),
                        c.getLesson().getTitle(),
                        c.getLesson().getModule().getCode(),
                        c.getChallengeType(),
                        c.getTitle(),
                        c.getPrompt(),
                        c.getStarterCode(),
                        c.getSetupSql(),
                        c.getMaxScore(),
                        testCaseRepository.findByChallengeIdOrderByOrderIndexAsc(c.getId()).size()
                ))
                .toList();
    }

    @Transactional
    public TeacherDtos.TeacherChallengeItem updateChallenge(Long challengeId, TeacherDtos.UpdateChallengeRequest req) {
        ChallengeEntity ch = challengeRepository.findById(challengeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reto no encontrado."));
        ch.setTitle(req.title().trim());
        ch.setPrompt(req.prompt().trim());
        ch.setStarterCode(req.starterCode());
        if (req.setupSql() != null) {
            ch.setSetupSql(req.setupSql());
        }
        ch = challengeRepository.save(ch);
        int tcCount = testCaseRepository.findByChallengeIdOrderByOrderIndexAsc(ch.getId()).size();
        return new TeacherDtos.TeacherChallengeItem(
                ch.getId(), ch.getLesson().getId(), ch.getLesson().getTitle(),
                ch.getLesson().getModule().getCode(), ch.getChallengeType(),
                ch.getTitle(), ch.getPrompt(), ch.getStarterCode(), ch.getSetupSql(),
                ch.getMaxScore(), tcCount
        );
    }

    @Transactional
    public TestCaseEntity addTestCase(Long challengeId, TeacherDtos.CreateTestCaseRequest req) {
        ChallengeEntity ch = challengeRepository.findById(challengeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reto no encontrado."));
        List<TestCaseEntity> existing = testCaseRepository.findByChallengeIdOrderByOrderIndexAsc(challengeId);
        int nextIdx = existing.stream().mapToInt(TestCaseEntity::getOrderIndex).max().orElse(0) + 1;

        TestCaseEntity tc = new TestCaseEntity();
        tc.setChallenge(ch);
        tc.setOrderIndex(nextIdx);
        tc.setDescription(req.description().trim());
        tc.setCheckType(req.checkType().trim().toUpperCase(Locale.ROOT));
        tc.setVerificationSql(req.verificationSql() != null ? req.verificationSql() : "");
        tc.setExpectedValue(req.expectedValue() != null ? req.expectedValue() : "");
        tc.setWeight(Math.max(1, req.weight()));
        tc.setHidden(req.hidden());
        return testCaseRepository.save(tc);
    }

    private String csvEscape(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
