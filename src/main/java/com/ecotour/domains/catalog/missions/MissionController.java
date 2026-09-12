package com.ecotour.domains.catalog.missions;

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
@RequestMapping("/api/v1/missions")
public class MissionController {

    private final MissionService missions;

    public MissionController(MissionService missions) {
        this.missions = missions;
    }

    @GetMapping
    public List<MissionApi.Response> list(@RequestParam(required = false) UUID communityId) {
        return missions.list(communityId).stream().map(MissionApi.Response::from).toList();
    }

    @GetMapping("/{id}")
    public MissionApi.Response get(@PathVariable UUID id) {
        return MissionApi.Response.from(missions.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MissionApi.Response create(@Valid @RequestBody MissionApi.WriteRequest request) {
        return MissionApi.Response.from(missions.create(request));
    }

    @PutMapping("/{id}")
    public MissionApi.Response update(
            @PathVariable UUID id,
            @Valid @RequestBody MissionApi.WriteRequest request
    ) {
        return MissionApi.Response.from(missions.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        missions.delete(id);
    }
}
