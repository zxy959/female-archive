package com.female.archive.controller;

import com.female.archive.entity.CurrentEvent;
import com.female.archive.repository.CurrentEventRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CurrentEventController {

    private final CurrentEventRepository eventRepository;

    public CurrentEventController(CurrentEventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @GetMapping("/events/list")
    public List<CurrentEvent> getAllEvents() {
        return eventRepository.findAll();
    }

    @GetMapping("/events/{id}")
    public CurrentEvent getEventById(@PathVariable Long id) {
        return eventRepository.findById(id).orElse(null);
    }

    @GetMapping("/events/type/{type}")
    public List<CurrentEvent> getEventsByType(@PathVariable String type) {
        return eventRepository.findByType(type);
    }
}