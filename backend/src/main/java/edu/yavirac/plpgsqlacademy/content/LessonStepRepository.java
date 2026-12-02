package edu.yavirac.plpgsqlacademy.content;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LessonStepRepository extends JpaRepository<LessonStepEntity, Long> {
    List<LessonStepEntity> findByLessonIdOrderByStageNumberAsc(Long lessonId);
}
