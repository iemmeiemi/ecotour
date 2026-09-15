package com.ecotour.domains.qr;

import com.ecotour.domains.identity.CurrentUserService;
import com.ecotour.domains.participation.ParticipationApi;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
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
public class QrCodeController {

    private final QrService qrCodes;
    private final CurrentUserService currentUsers;

    public QrCodeController(QrService qrCodes, CurrentUserService currentUsers) {
        this.qrCodes = qrCodes;
        this.currentUsers = currentUsers;
    }

    @PostMapping("/qr-codes")
    @ResponseStatus(HttpStatus.CREATED)
    public QrApi.Response create(
            @Valid @RequestBody QrApi.AdminCreateRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return qrCodes.toResponse(qrCodes.createForAdmin(currentUsers.require(jwt), request));
    }

    @PostMapping("/experiences/{experienceId}/qr-codes")
    @ResponseStatus(HttpStatus.CREATED)
    public QrApi.Response createForExperience(
            @PathVariable UUID experienceId,
            @Valid @RequestBody QrApi.HostCreateRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return qrCodes.toResponse(qrCodes.createForHost(currentUsers.require(jwt), experienceId, request));
    }

    @GetMapping("/qr-codes")
    public List<QrApi.Response> list(@AuthenticationPrincipal Jwt jwt) {
        return qrCodes.list(currentUsers.require(jwt)).stream().map(qrCodes::toResponse).toList();
    }

    @GetMapping("/qr-codes/{id}")
    public QrApi.Response get(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        return qrCodes.toResponse(qrCodes.get(currentUsers.require(jwt), id));
    }

    @PatchMapping("/qr-codes/{id}")
    public QrApi.Response changeStatus(
            @PathVariable UUID id,
            @Valid @RequestBody QrApi.StatusRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return qrCodes.toResponse(qrCodes.changeStatus(currentUsers.require(jwt), id, request.status()));
    }

    @PostMapping("/qr-codes/scans")
    public QrApi.ScanResponse scan(
            @Valid @RequestBody QrApi.ScanRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return qrCodes.scan(
                request.token(),
                request.missionId(),
                request.idempotencyKey(),
                currentUsers.optional(jwt),
                request.bookingId()
        );
    }

    @PostMapping("/participations/{id}/qr-completion")
    public ParticipationApi.Response complete(@PathVariable UUID id, @Valid @RequestBody QrApi.CompletionRequest request, @AuthenticationPrincipal Jwt jwt) {
        return ParticipationApi.Response.from(qrCodes.complete(currentUsers.require(jwt), id, request.verificationId()));
    }
}
