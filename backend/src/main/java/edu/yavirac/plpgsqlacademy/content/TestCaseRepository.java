package edu.yavirac.plpgsqlacademy.content;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TestCaseRepository extends JpaRepository<TestCaseEntity, Long> {
    List<TestCaseEntity> findByChallengeIdOrderByOrderIndexAsc(Long challengeId);
}
