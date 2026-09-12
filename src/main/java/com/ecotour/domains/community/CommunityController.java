package com.ecotour.domains.community;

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
@RequestMapping("/api/v1/communities")
public class CommunityController {

    private final CommunityService communities;

    public CommunityController(CommunityService communities) {
        this.communities = communities;
    }

    @GetMapping
    public List<CommunityApi.Response> list() {
        return communities.list().stream().map(CommunityApi.Response::from).toList();
    }

    @GetMapping("/{id}")
    public CommunityApi.Response get(@PathVariable UUID id) {
        return CommunityApi.Response.from(communities.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommunityApi.Response create(@Valid @RequestBody CommunityApi.WriteRequest request) {
        return CommunityApi.Response.from(communities.create(request));
    }

    @PutMapping("/{id}")
    public CommunityApi.Response update(
            @PathVariable UUID id,
            @Valid @RequestBody CommunityApi.WriteRequest request
    ) {
        return CommunityApi.Response.from(communities.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        communities.delete(id);
    }
}
