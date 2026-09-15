package com.ecotour.domains.booking;

import com.ecotour.domains.catalog.experiences.ExperienceApi;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;
import com.ecotour.domains.catalog.schedules.OccurrenceApi;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;
import com.ecotour.domains.identity.CurrentUserService;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.domains.participation.MissionParticipationRepository;
import com.ecotour.domains.participation.ParticipationStatus;
import com.ecotour.shared.api.ForbiddenException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class HostWorkspaceController {
    private final CurrentUserService currentUsers;
    private final ExperienceRepository experiences;
    private final ScheduleOccurrenceRepository occurrences;
    private final BookingRepository bookings;
    private final MissionParticipationRepository participations;

    public HostWorkspaceController(CurrentUserService currentUsers, ExperienceRepository experiences, ScheduleOccurrenceRepository occurrences, BookingRepository bookings, MissionParticipationRepository participations) {
        this.currentUsers = currentUsers; this.experiences = experiences; this.occurrences = occurrences;
        this.bookings = bookings; this.participations = participations;
    }

    public record HostBooking(BookingApi.Response booking, String travelerName, boolean missionCompleted) { }
    public record Workspace(List<ExperienceApi.Response> experiences, List<OccurrenceApi.Response> occurrences, List<HostBooking> bookings) { }

    @GetMapping("/api/v1/host/workspace")
    @Transactional(readOnly = true)
    public Workspace get(@AuthenticationPrincipal Jwt jwt) {
        var actor = currentUsers.require(jwt);
        if (actor.getRole() != UserRole.HOST) throw new ForbiddenException("A Host account is required");
        var owned = experiences.findByHostId(actor.getId());
        var slots = owned.stream().flatMap(item -> occurrences.findByExperienceId(item.getId()).stream()).map(OccurrenceApi.Response::from).toList();
        var reservations = bookings.findByOccurrence_Experience_Host_IdOrderByBookedAtDesc(actor.getId()).stream().map(item -> new HostBooking(
                BookingApi.Response.from(item), item.getUser().getDisplayName(),
                participations.findFirstByBooking_IdOrderByCreatedAtDesc(item.getId()).map(p -> p.getStatus() == ParticipationStatus.COMPLETED).orElse(false)
        )).toList();
        return new Workspace(owned.stream().map(ExperienceApi.Response::from).toList(), slots, reservations);
    }
}
