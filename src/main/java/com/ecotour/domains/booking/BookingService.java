package com.ecotour.domains.booking;

import com.ecotour.domains.catalog.experiences.Experience;
import com.ecotour.domains.catalog.schedules.OccurrenceStatus;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrence;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;
import com.ecotour.domains.identity.User;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.domains.participation.MissionParticipation;
import com.ecotour.shared.api.ForbiddenException;
import com.ecotour.domains.identity.UserRepository;
import com.ecotour.domains.participation.MissionParticipationRepository;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private static final BigDecimal ZERO = BigDecimal.ZERO.setScale(2, RoundingMode.UNNECESSARY);

    private final BookingRepository bookings;
    private final ScheduleOccurrenceRepository occurrences;
    private final UserRepository users;
    private final MissionParticipationRepository participations;

    public BookingService(
            BookingRepository bookings,
            ScheduleOccurrenceRepository occurrences,
            UserRepository users,
            MissionParticipationRepository participations
    ) {
        this.bookings = bookings;
        this.occurrences = occurrences;
        this.users = users;
        this.participations = participations;
    }

    @Transactional(readOnly = true)
    public List<Booking> list() {
        List<Booking> items = bookings.findAll();
        items.forEach(this::initialize);
        return items;
    }

    @Transactional(readOnly = true)
    public List<Booking> listFor(User actor) {
        List<Booking> items = actor.getRole() == UserRole.ADMIN ? bookings.findAll()
                : actor.getRole() == UserRole.HOST ? bookings.findByOccurrence_Experience_Host_IdOrderByBookedAtDesc(actor.getId())
                : bookings.findByUser_IdOrderByBookedAtDesc(actor.getId());
        items.forEach(this::initialize);
        return items;
    }

    @Transactional(readOnly = true)
    public Booking getFor(User actor, UUID id) {
        Booking booking = get(id);
        if (actor.getRole() != UserRole.ADMIN && !booking.getUser().getId().equals(actor.getId())
                && !(actor.getRole() == UserRole.HOST && booking.getOccurrence().getExperience().getHost().getId().equals(actor.getId()))) {
            throw new ForbiddenException("This booking is not accessible to your account");
        }
        return booking;
    }

    @Transactional(readOnly = true)
    public Booking get(UUID id) {
        Booking booking = bookings.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking"));
        initialize(booking);
        return booking;
    }

    @Transactional
    public Booking createConfirmed(
            User traveler,
            UUID occurrenceId,
            int quantity,
            BigDecimal discountAmount,
            String voucherCode
    ) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("quantity must be greater than 0");
        }
        User managedTraveler = users.getReferenceById(traveler.getId());
        ScheduleOccurrence occurrence = occurrences.lockById(occurrenceId)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule occurrence"));
        if (occurrence.getStatus() == OccurrenceStatus.CANCELLED) {
            throw new ResourceConflictException("Occurrence is cancelled");
        }
        Experience experience = occurrence.getExperience();

        long alreadyBooked = bookings.sumConfirmedQuantity(occurrence.getId());
        if (alreadyBooked + quantity > occurrence.getCapacity()) {
            throw new CapacityExceededException();
        }

        BigDecimal unitPrice = experience.getPrice().setScale(2, RoundingMode.HALF_UP);
        BigDecimal discount = discountAmount == null
                ? ZERO
                : discountAmount.setScale(2, RoundingMode.HALF_UP);
        if (discount.signum() < 0) {
            throw new IllegalArgumentException("discount_amount must be >= 0");
        }
        String voucher = discount.compareTo(ZERO) == 0 ? null : voucherCode;
        if (discount.compareTo(ZERO) > 0 && (voucher == null || voucher.isBlank())) {
            throw new IllegalArgumentException("voucher_code is required when a discount is applied");
        }
        BigDecimal line = unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
        if (discount.compareTo(line) > 0) {
            throw new IllegalArgumentException("discount_amount cannot exceed unit_price × quantity");
        }
        BigDecimal total = line.subtract(discount);

        Booking booking = new Booking(
                managedTraveler,
                occurrence,
                quantity,
                unitPrice,
                discount,
                voucher,
                total,
                experience.getCurrency(),
                BookingStatus.CONFIRMED,
                Instant.now()
        );
        Booking saved = bookings.save(booking);
        participations.save(MissionParticipation.hosted(managedTraveler, experience.getMission(), saved));
        refreshOccurrenceFill(occurrence);
        initialize(saved);
        return saved;
    }

    @Transactional
    public Booking changeStatus(UUID id, BookingStatus status) {
        Booking booking = get(id);
        BookingStatus current = booking.getStatus();
        if (current == status) {
            return booking;
        }
        ScheduleOccurrence occurrence = occurrences.lockById(booking.getOccurrence().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule occurrence"));
        if (status == BookingStatus.CONFIRMED && current != BookingStatus.CONFIRMED) {
            long alreadyBooked = bookings.sumConfirmedQuantity(occurrence.getId());
            if (alreadyBooked + booking.getQuantity() > occurrence.getCapacity()) {
                throw new CapacityExceededException();
            }
        }
        booking.changeStatus(status);
        refreshOccurrenceFill(occurrence);
        initialize(booking);
        return booking;
    }

    @Transactional
    public void delete(UUID id) {
        Booking booking = get(id);
        if (participations.existsByBooking_Id(id)) {
            throw new ResourceConflictException("Booking still has participations");
        }
        UUID occurrenceId = booking.getOccurrence().getId();
        bookings.delete(booking);
        occurrences.lockById(occurrenceId).ifPresent(this::refreshOccurrenceFill);
    }

    private void initialize(Booking booking) {
        Hibernate.initialize(booking.getUser());
        Hibernate.initialize(booking.getOccurrence());
    }

    private void refreshOccurrenceFill(ScheduleOccurrence occurrence) {
        if (occurrence.getStatus() == OccurrenceStatus.CANCELLED
                || occurrence.getStatus() == OccurrenceStatus.COMPLETED) {
            return;
        }
        long booked = bookings.sumConfirmedQuantity(occurrence.getId());
        occurrence.changeStatus(booked >= occurrence.getCapacity()
                ? OccurrenceStatus.FULL
                : OccurrenceStatus.AVAILABLE);
    }
}
