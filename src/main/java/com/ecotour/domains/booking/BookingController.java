package com.ecotour.domains.booking;

import com.ecotour.domains.identity.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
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
public class BookingController {

    private final BookingService bookings;
    private final CurrentUserService currentUsers;

    public BookingController(BookingService bookings, CurrentUserService currentUsers) {
        this.bookings = bookings;
        this.currentUsers = currentUsers;
    }

    @PostMapping("/schedule-occurrences/{occurrenceId}/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingApi.Response create(
            @PathVariable UUID occurrenceId,
            @Valid @RequestBody BookingApi.CreateRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return BookingApi.Response.from(bookings.createConfirmed(
                currentUsers.require(jwt),
                occurrenceId,
                request.quantity(),
                request.discountAmount(),
                request.voucherCode()
        ));
    }

    @GetMapping("/bookings")
    public List<BookingApi.Response> list() {
        return bookings.list().stream().map(BookingApi.Response::from).toList();
    }

    @GetMapping("/bookings/{id}")
    public BookingApi.Response get(@PathVariable UUID id) {
        return BookingApi.Response.from(bookings.get(id));
    }

    @PatchMapping("/bookings/{id}")
    public BookingApi.Response changeStatus(
            @PathVariable UUID id,
            @Valid @RequestBody BookingApi.StatusRequest request
    ) {
        return BookingApi.Response.from(bookings.changeStatus(id, request.status()));
    }

    @DeleteMapping("/bookings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        bookings.delete(id);
    }
}
