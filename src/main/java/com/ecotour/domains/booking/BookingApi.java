package com.ecotour.domains.booking;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class BookingApi {

    private BookingApi() {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CreateRequest(
            @NotNull @Min(1) Integer quantity,
            BigDecimal discountAmount,
            String voucherCode
    ) {
    }

    public record StatusRequest(@NotNull BookingStatus status) {
    }

    public record Response(
            UUID id,
            UUID userId,
            UUID occurrenceId,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal discountAmount,
            String voucherCode,
            BigDecimal totalAmount,
            String currency,
            BookingStatus status,
            Instant bookedAt,
            Instant createdAt,
            Instant updatedAt
    ) {
        static Response from(Booking booking) {
            return new Response(
                    booking.getId(),
                    booking.getUser().getId(),
                    booking.getOccurrence().getId(),
                    booking.getQuantity(),
                    booking.getUnitPrice(),
                    booking.getDiscountAmount(),
                    booking.getVoucherCode(),
                    booking.getTotalAmount(),
                    booking.getCurrency(),
                    booking.getStatus(),
                    booking.getBookedAt(),
                    booking.getCreatedAt(),
                    booking.getUpdatedAt()
            );
        }
    }
}
