package edu.yavirac.plpgsqlacademy.content;

import jakarta.persistence.*;

@Entity
@Table(name = "test_cases")
public class TestCaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "challenge_id", nullable = false)
    private ChallengeEntity challenge;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;

    @Column(nullable = false, length = 255)
    private String description;

    @Column(name = "check_type", nullable = false, length = 40)
    private String checkType;

    @Column(name = "verification_sql", nullable = false, columnDefinition = "TEXT")
    private String verificationSql = "";

    @Column(name = "expected_value", nullable = false, columnDefinition = "TEXT")
    private String expectedValue = "";

    @Column(nullable = false)
    private Integer weight = 1;

    @Column(name = "is_hidden", nullable = false)
    private boolean hidden = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ChallengeEntity getChallenge() { return challenge; }
    public void setChallenge(ChallengeEntity challenge) { this.challenge = challenge; }
    public Integer getOrderIndex() { return orderIndex; }
    public void setOrderIndex(Integer orderIndex) { this.orderIndex = orderIndex; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCheckType() { return checkType; }
    public void setCheckType(String checkType) { this.checkType = checkType; }
    public String getVerificationSql() { return verificationSql; }
    public void setVerificationSql(String verificationSql) { this.verificationSql = verificationSql; }
    public String getExpectedValue() { return expectedValue; }
    public void setExpectedValue(String expectedValue) { this.expectedValue = expectedValue; }
    public Integer getWeight() { return weight; }
    public void setWeight(Integer weight) { this.weight = weight; }
    public boolean isHidden() { return hidden; }
    public void setHidden(boolean hidden) { this.hidden = hidden; }
}
