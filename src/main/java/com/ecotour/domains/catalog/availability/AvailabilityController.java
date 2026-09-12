package com.ecotour.domains.catalog.availability;

import com.ecotour.domains.catalog.schedules.OccurrenceApi;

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

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/availability-rules")
public class AvailabilityController {

    private final AvailabilityService availability;

    public AvailabilityController(AvailabilityService availability) {
        this.availability = availability;
    }

    @GetMapping
    public List<AvailabilityApi.RuleResponse> listRules(@RequestParam(required = false) UUID experienceId) {
        return availability.listRules(experienceId).stream().map(AvailabilityApi.RuleResponse::from).toList();
    }

    @GetMapping("/{id}")
    public AvailabilityApi.RuleResponse getRule(@PathVariable UUID id) {
        return AvailabilityApi.RuleResponse.from(availability.getRule(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AvailabilityApi.RuleResponse createRule(@Valid @RequestBody AvailabilityApi.RuleWriteRequest request) {
        return AvailabilityApi.RuleResponse.from(availability.createRule(request));
    }

    @PutMapping("/{id}")
    public AvailabilityApi.RuleResponse updateRule(
            @PathVariable UUID id,
            @Valid @RequestBody AvailabilityApi.RuleWriteRequest request
    ) {
        return AvailabilityApi.RuleResponse.from(availability.updateRule(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRule(@PathVariable UUID id) {
        availability.deleteRule(id);
    }

    @GetMapping("/{id}/slots")
    public List<AvailabilityApi.SlotResponse> listSlots(@PathVariable UUID id) {
        return availability.listSlots(id).stream().map(AvailabilityApi.SlotResponse::from).toList();
    }

    @PostMapping("/{id}/slots")
    @ResponseStatus(HttpStatus.CREATED)
    public AvailabilityApi.SlotResponse createSlot(
            @PathVariable UUID id,
            @Valid @RequestBody AvailabilityApi.SlotWriteRequest request
    ) {
        return AvailabilityApi.SlotResponse.from(availability.createSlot(id, request));
    }

    @PutMapping("/{id}/slots/{slotId}")
    public AvailabilityApi.SlotResponse updateSlot(
            @PathVariable UUID id,
            @PathVariable UUID slotId,
            @Valid @RequestBody AvailabilityApi.SlotWriteRequest request
    ) {
        return AvailabilityApi.SlotResponse.from(availability.updateSlot(id, slotId, request));
    }

    @DeleteMapping("/{id}/slots/{slotId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSlot(@PathVariable UUID id, @PathVariable UUID slotId) {
        availability.deleteSlot(id, slotId);
    }

    @PostMapping("/{id}/generate")
    public List<OccurrenceApi.Response> generate(
            @PathVariable UUID id,
            @RequestParam(required = false) LocalDate until
    ) {
        return availability.generate(id, until).stream().map(OccurrenceApi.Response::from).toList();
    }
}
