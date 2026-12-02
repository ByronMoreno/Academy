package edu.yavirac.plpgsqlacademy.progress;

import edu.yavirac.plpgsqlacademy.auth.User;
import edu.yavirac.plpgsqlacademy.content.ChallengeEntity;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "submissions")
public class SubmissionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "challenge_id", nullable = false)
    private ChallengeEntity challenge;

    @Column(name = "submitted_code", nullable = false, columnDefinition = "TEXT")
    private String submittedCode;

    @Column(nullable = false)
    private boolean passed = false;

    @Column(nullable = false)
    private Integer score = 0;

    @Column(name = "execution_ms", nullable = false)
    private Long executionMs = 0L;

    @Column(name = "sql_state", length = 10)
    private String sqlState;

    @Column(name = "error_category", length = 60)
    private String errorCategory;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "notices_json", nullable = false, columnDefinition = "TEXT")
    private String noticesJson = "[]";

    @Column(name = "test_results_json", nullable = false, columnDefinition = "TEXT")
    private String testResultsJson = "[]";

    @Column(name = "adaptive_tip_json", columnDefinition = "TEXT")
    private String adaptiveTipJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public ChallengeEntity getChallenge() { return challenge; }
    public void setChallenge(ChallengeEntity challenge) { this.challenge = challenge; }
    public String getSubmittedCode() { return submittedCode; }
    public void setSubmittedCode(String submittedCode) { this.submittedCode = submittedCode; }
    public boolean isPassed() { return passed; }
    public void setPassed(boolean passed) { this.passed = passed; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public Long getExecutionMs() { return executionMs; }
    public void setExecutionMs(Long executionMs) { this.executionMs = executionMs; }
    public String getSqlState() { return sqlState; }
    public void setSqlState(String sqlState) { this.sqlState = sqlState; }
    public String getErrorCategory() { return errorCategory; }
    public void setErrorCategory(String errorCategory) { this.errorCategory = errorCategory; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public String getNoticesJson() { return noticesJson; }
    public void setNoticesJson(String noticesJson) { this.noticesJson = noticesJson; }
    public String getTestResultsJson() { return testResultsJson; }
    public void setTestResultsJson(String testResultsJson) { this.testResultsJson = testResultsJson; }
    public String getAdaptiveTipJson() { return adaptiveTipJson; }
    public void setAdaptiveTipJson(String adaptiveTipJson) { this.adaptiveTipJson = adaptiveTipJson; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
