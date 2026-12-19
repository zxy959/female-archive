package com.female.archive.controller;

import com.female.archive.entity.Health;
import com.female.archive.repository.HealthRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final HealthRepository healthRepository;

    public HealthController(HealthRepository healthRepository) {
        this.healthRepository = healthRepository;
    }

    @GetMapping("/health/list")
    public List<Health> getAllHealth() {
        return healthRepository.findAll();
    }

    @GetMapping("/health/{id}")
    public Health getHealthById(@PathVariable Long id) {
        return healthRepository.findById(id).orElse(null);
    }

    @GetMapping("/health/category/{category}")
    public List<Health> getHealthByCategory(@PathVariable String category) {
        return healthRepository.findByCategory(category);
    }
}