package com.female.archive.repository;

import com.female.archive.entity.CurrentEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CurrentEventRepository extends JpaRepository<CurrentEvent, Long> {
    List<CurrentEvent> findByType(String type);
}