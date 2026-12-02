package edu.yavirac.plpgsqlacademy.progress;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserProgressRepository extends JpaRepository<UserProgressEntity, UUID> {
    List<UserProgressEntity> findByUserId(UUID userId);
    Optional<UserProgressEntity> findByUserIdAndLessonId(UUID userId, Long lessonId);
    List<UserProgressEntity> findAllByUserIdIn(List<UUID> userIds);
}
