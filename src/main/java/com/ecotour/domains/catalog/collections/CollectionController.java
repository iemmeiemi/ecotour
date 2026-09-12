package com.ecotour.domains.catalog.collections;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/collections")
public class CollectionController {

    private final CollectionService collections;

    public CollectionController(CollectionService collections) {
        this.collections = collections;
    }

    @GetMapping
    public List<CollectionApi.Response> list() {
        return collections.list().stream().map(CollectionApi.Response::from).toList();
    }

    @GetMapping("/{id}")
    public CollectionApi.Response get(@PathVariable UUID id) {
        return CollectionApi.Response.from(collections.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CollectionApi.Response create(@Valid @RequestBody CollectionApi.WriteRequest request) {
        return CollectionApi.Response.from(collections.create(request));
    }

    @PutMapping("/{id}")
    public CollectionApi.Response update(
            @PathVariable UUID id,
            @Valid @RequestBody CollectionApi.WriteRequest request
    ) {
        return CollectionApi.Response.from(collections.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        collections.delete(id);
    }

    @GetMapping("/{id}/missions")
    public List<CollectionApi.MissionLinkResponse> listMissions(@PathVariable UUID id) {
        return collections.listMissions(id).stream().map(CollectionApi.MissionLinkResponse::from).toList();
    }

    @PostMapping("/{id}/missions")
    @ResponseStatus(HttpStatus.CREATED)
    public CollectionApi.MissionLinkResponse addMission(
            @PathVariable UUID id,
            @Valid @RequestBody CollectionApi.LinkRequest request
    ) {
        return CollectionApi.MissionLinkResponse.from(collections.addMission(id, request));
    }

    @DeleteMapping("/{id}/missions/{missionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeMission(@PathVariable UUID id, @PathVariable UUID missionId) {
        collections.removeMission(id, missionId);
    }
}
