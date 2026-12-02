package edu.yavirac.plpgsqlacademy.content;

import jakarta.persistence.*;

@Entity
@Table(name = "lesson_steps")
public class LessonStepEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lesson_id", nullable = false)
    private LessonEntity lesson;

    @Column(name = "stage_number", nullable = false)
    private Integer stageNumber;

    @Column(name = "stage_type", nullable = false, length = 20)
    private String stageType;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(name = "content_json", nullable = false, columnDefinition = "TEXT")
    private String contentJson;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LessonEntity getLesson() { return lesson; }
    public void setLesson(LessonEntity lesson) { this.lesson = lesson; }
    public Integer getStageNumber() { return stageNumber; }
    public void setStageNumber(Integer stageNumber) { this.stageNumber = stageNumber; }
    public String getStageType() { return stageType; }
    public void setStageType(String stageType) { this.stageType = stageType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContentJson() { return contentJson; }
    public void setContentJson(String contentJson) { this.contentJson = contentJson; }
}
