package com.female.archive.controller;

import com.female.archive.entity.MovementEvent;
import com.female.archive.repository.MovementEventRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movement")
public class MovementEventController {

    private final MovementEventRepository movementEventRepository;

    public MovementEventController(MovementEventRepository movementEventRepository) {
        this.movementEventRepository = movementEventRepository;
    }

    // 获取所有运动事件（按年份排序）
    @GetMapping("/events")
    public List<MovementEvent> getAllEvents() {
        return movementEventRepository.findAllByOrderByYearAsc();
    }

    // 获取单个运动事件（按ID）
    @GetMapping("/event/{id}")
    public MovementEvent getEventById(@PathVariable Long id) {
        return movementEventRepository.findById(id).orElse(null);
    }
}