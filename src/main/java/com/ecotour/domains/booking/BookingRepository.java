package com.ecotour.domains.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

public interface BookingRepository extends JpaRepository<Booking, UUID> {

    List<Booking> findByUser_IdOrderByBookedAtDesc(UUID userId);
    List<Booking> findByOccurrence_Experience_Host_IdOrderByBookedAtDesc(UUID hostId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Booking b where b.id = :id")
    Optional<Booking> lockById(@Param("id") UUID id);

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
