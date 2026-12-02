package edu.yavirac.plpgsqlacademy.content;

import jakarta.persistence.*;

@Entity
@Table(name = "challenges")
public class ChallengeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lesson_id", nullable = false, unique = true)
    private LessonEntity lesson;

    @Column(name = "challenge_type", nullable = false, length = 30)
    private String challengeType;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String prompt;

    @Column(name = "starter_code", nullable = false, columnDefinition = "TEXT")
    private String starterCode;

    @Column(name = "setup_sql", nullable = false, columnDefinition = "TEXT")
    private String setupSql = "";

    @Column(name = "solution_reference", nullable = false, columnDefinition = "TEXT")
    private String solutionReference;

    @Column(name = "max_score", nullable = false)
    private Integer maxScore = 100;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LessonEntity getLesson() { return lesson; }
    public void setLesson(LessonEntity lesson) { this.lesson = lesson; }
    public String getChallengeType() { return challengeType; }
    public void setChallengeType(String challengeType) { this.challengeType = challengeType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }
    public String getStarterCode() { return starterCode; }
    public void setStarterCode(String starterCode) { this.starterCode = starterCode; }
    public String getSetupSql() { return setupSql; }
    public void setSetupSql(String setupSql) { this.setupSql = setupSql; }
    public String getSolutionReference() { return solutionReference; }
    public void setSolutionReference(String solutionReference) { this.solutionReference = solutionReference; }
    public Integer getMaxScore() { return maxScore; }
    public void setMaxScore(Integer maxScore) { this.maxScore = maxScore; }
}
