package com.female.archive.controller;

import com.female.archive.entity.Person;
import com.female.archive.repository.PersonRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PersonController {

    private final PersonRepository personRepository;

    public PersonController(PersonRepository personRepository) {
        this.personRepository = personRepository;
    }

    // 获取所有人物的 API：GET /api/persons
    @GetMapping("/persons")
    public List<Person> getAllPersons() {
        return personRepository.findAll();
    }

    // 获取单个人物的 API：GET /api/person/1
    @GetMapping("/person/{id}")
    public Person getPersonById(@PathVariable Long id) {
        return personRepository.findById(id).orElse(null);
    }

    // 获取有经纬度的人物（用于地图）
    @GetMapping("/map/persons")
    public List<Person> getMapPersons() {
        return personRepository.findByLatitudeIsNotNullAndLongitudeIsNotNull();
    }
}