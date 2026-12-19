package com.female.archive.repository;

import com.female.archive.entity.MovementEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MovementEventRepository extends JpaRepository<MovementEvent, Long> {
    List<MovementEvent> findAllByOrderByYearAsc();
}