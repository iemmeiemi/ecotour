package com.ecotour.domains.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID> {

    @Query("""
            select coalesce(sum(b.quantity), 0)
            from Booking b
            where b.occurrence.id = :occurrenceId
              and b.status = com.ecotour.domains.booking.BookingStatus.CONFIRMED
            """)
    long sumConfirmedQuantity(@Param("occurrenceId") UUID occurrenceId);

    boolean existsByOccurrence_Id(UUID occurrenceId);

    boolean existsByOccurrence_IdAndStatus(UUID occurrenceId, BookingStatus status);

    default boolean existsConfirmedByOccurrenceId(UUID occurrenceId) {
        return existsByOccurrence_IdAndStatus(occurrenceId, BookingStatus.CONFIRMED);
    }
}
