package com.ecotour.domains.catalog.schedules;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedule-occurrences")
public class ScheduleOccurrenceController {

    private final ScheduleOccurrenceService occurrences;

    public ScheduleOccurrenceController(ScheduleOccurrenceService occurrences) {
        this.occurrences = occurrences;
    }

    @GetMapping
    public List<OccurrenceApi.Response> list(@RequestParam(required = false) UUID experienceId) {
        return occurrences.list(experienceId).stream().map(OccurrenceApi.Response::from).toList();
    }

    @GetMapping("/{id}")
    public OccurrenceApi.Response get(@PathVariable UUID id) {
        return OccurrenceApi.Response.from(occurrences.get(id));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        occurrences.delete(id);
    }
}
