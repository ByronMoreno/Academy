package edu.yavirac.plpgsqlacademy.progress;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SubmissionRepository extends JpaRepository<SubmissionEntity, UUID> {
    List<SubmissionEntity> findTop10ByUserIdAndChallengeIdOrderByCreatedAtDesc(UUID userId, Long challengeId);
    long countByUserIdAndErrorCategory(UUID userId, String errorCategory);
    long countByUserIdAndChallengeIdAndPassedFalse(UUID userId, Long challengeId);
    List<SubmissionEntity> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<SubmissionEntity> findByPassedFalseOrderByCreatedAtDesc(Pageable pageable);
}
