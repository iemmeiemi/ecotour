package com.ecotour.domains.impact;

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
@RequestMapping("/api/v1/impacts")
public class ImpactController {

    private final ImpactService impacts;

    public ImpactController(ImpactService impacts) {
        this.impacts = impacts;
    }

    @GetMapping
    public List<ImpactApi.Response> list(@RequestParam(required = false) UUID participationId) {
        return impacts.list(participationId).stream().map(ImpactApi.Response::from).toList();
    }

    @GetMapping("/{id}")
    public ImpactApi.Response get(@PathVariable UUID id) {
        return ImpactApi.Response.from(impacts.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ImpactApi.Response create(@Valid @RequestBody ImpactApi.WriteRequest request) {
        return ImpactApi.Response.from(impacts.create(request));
    }

    @PutMapping("/{id}")
    public ImpactApi.Response update(
            @PathVariable UUID id,
            @Valid @RequestBody ImpactApi.WriteRequest request
    ) {
        return ImpactApi.Response.from(impacts.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        impacts.delete(id);
    }
}
