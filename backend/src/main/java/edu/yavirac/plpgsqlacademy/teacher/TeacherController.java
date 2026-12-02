package edu.yavirac.plpgsqlacademy.teacher;

import edu.yavirac.plpgsqlacademy.content.TestCaseEntity;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teacher")
@PreAuthorize("hasRole('TEACHER')")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    @GetMapping("/dashboard")
    public TeacherDtos.DashboardResponse dashboard() {
        return teacherService.getDashboard();
    }

    @GetMapping("/submissions")
    public List<TeacherDtos.RecentSubmissionDto> submissions(
            @RequestParam(defaultValue = "false") boolean onlyFailed,
            @RequestParam(defaultValue = "30") int limit
    ) {
        return teacherService.getRecentSubmissions(onlyFailed, limit);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv() {
        String csv = teacherService.exportGradesCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=calificaciones-plpgsql-academy.csv")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping("/challenges")
    public List<TeacherDtos.TeacherChallengeItem> challenges() {
        return teacherService.listChallenges();
    }

    @PutMapping("/challenges/{challengeId}")
    public TeacherDtos.TeacherChallengeItem updateChallenge(
            @PathVariable Long challengeId,
            @Valid @RequestBody TeacherDtos.UpdateChallengeRequest req
    ) {
        return teacherService.updateChallenge(challengeId, req);
    }

    @PostMapping("/challenges/{challengeId}/test-cases")
    public Map<String, Object> addTestCase(
            @PathVariable Long challengeId,
            @Valid @RequestBody TeacherDtos.CreateTestCaseRequest req
    ) {
        TestCaseEntity saved = teacherService.addTestCase(challengeId, req);
        return Map.of(
                "id", saved.getId(),
                "description", saved.getDescription(),
                "checkType", saved.getCheckType(),
                "weight", saved.getWeight(),
                "hidden", saved.isHidden()
        );
    }
}
