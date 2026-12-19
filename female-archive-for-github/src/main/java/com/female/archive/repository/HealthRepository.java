package com.female.archive.repository;

import com.female.archive.entity.Health;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HealthRepository extends JpaRepository<Health, Long> {
    List<Health> findByCategory(String category);
}