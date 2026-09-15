package com.ecotour.domains.participation;

import com.ecotour.domains.identity.CurrentUserService;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.shared.api.ForbiddenException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class ParticipationController {

    private final ParticipationService participations;
    private final CurrentUserService currentUsers;

    public ParticipationController(ParticipationService participations, CurrentUserService currentUsers) {
        this.participations = participations;
        this.currentUsers = currentUsers;
    }

    @GetMapping("/participations")
    public List<ParticipationApi.Response> list(@AuthenticationPrincipal Jwt jwt) {
        return participations.listFor(currentUsers.require(jwt)).stream().map(ParticipationApi.Response::from).toList();
    }

    @GetMapping("/participations/{id}")
    public ParticipationApi.Response get(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        return ParticipationApi.Response.from(participations.getFor(currentUsers.require(jwt), id));
    }

    @PostMapping("/participations")
    @ResponseStatus(HttpStatus.CREATED)
    public ParticipationApi.Response create(
            @Valid @RequestBody ParticipationApi.CreateRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ParticipationApi.Response.from(participations.start(
                currentUsers.require(jwt),
                request.missionId(),
                request.bookingId()
        ));
    }

    @DeleteMapping("/participations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        participations.delete(id);
    }

    @PostMapping("/participations/{id}/complete")
    public ParticipationApi.VerificationResponse complete(
            @PathVariable UUID id,
            @Valid @RequestBody ParticipationApi.CompleteRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ParticipationApi.VerificationResponse.from(participations.complete(
                id,
                request.verificationType(),
                currentUsers.require(jwt),
                request.evidenceRef()
        ));
    }

    @GetMapping("/participations/{id}/verifications")
    public List<ParticipationApi.VerificationResponse> listVerifications(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        participations.getFor(currentUsers.require(jwt), id);
        return participations.listVerifications(id).stream()
                .map(ParticipationApi.VerificationResponse::from)
                .toList();
    }

    @GetMapping("/verifications/{id}")
    public ParticipationApi.VerificationResponse getVerification(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        var verification = participations.getVerification(id);
        participations.getFor(currentUsers.require(jwt), verification.getParticipation().getId());
        return ParticipationApi.VerificationResponse.from(verification);
    }

    @DeleteMapping("/verifications/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVerification(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        participations.deleteVerification(id);
    }

    private void requireAdmin(Jwt jwt) {
        if (currentUsers.require(jwt).getRole() != UserRole.ADMIN) throw new ForbiddenException("Only an administrator may delete verification records");
    }
}
