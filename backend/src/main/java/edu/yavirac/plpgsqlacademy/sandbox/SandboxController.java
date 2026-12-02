package edu.yavirac.plpgsqlacademy.sandbox;

import edu.yavirac.plpgsqlacademy.auth.User;
import edu.yavirac.plpgsqlacademy.progress.SubmissionRepository;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sandbox")
public class SandboxController {

    private final SandboxExecutorService sandboxExecutor;
    private final ChallengeGraderService graderService;
    private final AdaptiveRuleEngine adaptiveRuleEngine;
    private final SubmissionRepository submissionRepository;

    public SandboxController(
            SandboxExecutorService sandboxExecutor,
            ChallengeGraderService graderService,
            AdaptiveRuleEngine adaptiveRuleEngine,
            SubmissionRepository submissionRepository
    ) {
        this.sandboxExecutor = sandboxExecutor;
        this.graderService = graderService;
        this.adaptiveRuleEngine = adaptiveRuleEngine;
        this.submissionRepository = submissionRepository;
    }

    @PostMapping("/execute")
    public SandboxDtos.ExecuteResponse execute(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SandboxDtos.ExecuteRequest req
    ) {
        SandboxExecutorService.RawExecutionResult res =
                sandboxExecutor.executeStandalone(req.setupSql(), req.code());

        SandboxDtos.AdaptiveTip tip = null;
        if (!res.success() && res.error() != null) {
            AdaptiveRuleEngine.Diagnosis d = adaptiveRuleEngine.diagnoseError(res.error(), null, 0L);
            if (d != null) {
                long prev = submissionRepository.countByUserIdAndErrorCategory(user.getId(), d.category());
                d = adaptiveRuleEngine.diagnoseError(res.error(), null, prev);
                tip = d.tip();
            }
        }

        return new SandboxDtos.ExecuteResponse(
                res.success(),
                res.executionMs(),
                res.notices(),
                res.resultTables(),
                res.error(),
                tip
        );
    }

    @PostMapping("/challenges/{challengeId}/submit")
    public SandboxDtos.SubmitChallengeResponse submitChallenge(
            @AuthenticationPrincipal User user,
            @PathVariable Long challengeId,
            @Valid @RequestBody SandboxDtos.SubmitChallengeRequest req
    ) {
        return graderService.gradeSubmission(user, challengeId, req.code());
    }

    @GetMapping("/challenges/{challengeId}/submissions")
    public List<SandboxDtos.SubmissionHistoryItem> myChallengeSubmissions(
            @AuthenticationPrincipal User user,
            @PathVariable Long challengeId
    ) {
        return submissionRepository
                .findTop10ByUserIdAndChallengeIdOrderByCreatedAtDesc(user.getId(), challengeId)
                .stream()
                .map(s -> new SandboxDtos.SubmissionHistoryItem(
                        s.getId(),
                        s.isPassed(),
                        s.getScore(),
                        s.getExecutionMs(),
                        s.getSqlState(),
                        s.getErrorCategory(),
                        s.getErrorMessage(),
                        s.getSubmittedCode(),
                        s.getCreatedAt()
                ))
                .toList();
    }
}
