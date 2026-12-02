package edu.yavirac.plpgsqlacademy.content;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ChallengeRepository extends JpaRepository<ChallengeEntity, Long> {
    Optional<ChallengeEntity> findByLessonId(Long lessonId);
}
