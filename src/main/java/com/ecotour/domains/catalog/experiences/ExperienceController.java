package com.ecotour.domains.catalog.experiences;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/experiences")
public class ExperienceController {

    private final ExperienceService experiences;

    public ExperienceController(ExperienceService experiences) {
        this.experiences = experiences;
    }

    @GetMapping
    public List<ExperienceApi.Response> list(@RequestParam(required = false) UUID missionId) {
        return experiences.list(missionId).stream().map(ExperienceApi.Response::from).toList();
    }

    @GetMapping("/{id}")
    public ExperienceApi.Response get(@PathVariable UUID id) {
        return ExperienceApi.Response.from(experiences.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExperienceApi.Response create(@Valid @RequestBody ExperienceApi.WriteRequest request) {
        return ExperienceApi.Response.from(experiences.create(request));
    }

    @PutMapping("/{id}")
    public ExperienceApi.Response update(
            @PathVariable UUID id,
            @Valid @RequestBody ExperienceApi.WriteRequest request
    ) {
        return ExperienceApi.Response.from(experiences.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        experiences.delete(id);
    }
}
