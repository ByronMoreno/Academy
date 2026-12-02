package edu.yavirac.plpgsqlacademy.content;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LessonRepository extends JpaRepository<LessonEntity, Long> {
    List<LessonEntity> findByModuleIdOrderByOrderIndexAsc(Long moduleId);
    List<LessonEntity> findAllByOrderByModuleOrderIndexAscOrderIndexAsc();
    Optional<LessonEntity> findBySlug(String slug);
}
