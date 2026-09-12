package com.ecotour;

import com.ecotour.domains.booking.Booking;
import com.ecotour.domains.booking.BookingService;
import com.ecotour.domains.booking.CapacityExceededException;
import com.ecotour.domains.catalog.availability.AvailabilityGenerationService;
import com.ecotour.domains.catalog.availability.AvailabilityMode;
import com.ecotour.domains.catalog.availability.AvailabilityRule;
import com.ecotour.domains.catalog.availability.AvailabilityRuleRepository;
import com.ecotour.domains.catalog.availability.AvailabilitySlot;
import com.ecotour.domains.catalog.availability.AvailabilitySlotRepository;
import com.ecotour.domains.catalog.availability.AvailabilityStatus;
import com.ecotour.domains.catalog.collections.Collection;
import com.ecotour.domains.catalog.collections.CollectionMission;
import com.ecotour.domains.catalog.collections.CollectionMissionRepository;
import com.ecotour.domains.catalog.collections.CollectionRepository;
import com.ecotour.domains.catalog.experiences.Experience;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;
import com.ecotour.domains.catalog.experiences.ExperienceService;
import com.ecotour.domains.catalog.experiences.HostRequiredException;
import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.catalog.missions.MissionRepository;
import com.ecotour.domains.catalog.schedules.OccurrenceStatus;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrence;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;
import com.ecotour.domains.community.Community;
import com.ecotour.domains.community.CommunityRepository;
import com.ecotour.domains.identity.User;
import com.ecotour.domains.identity.UserRepository;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.domains.impact.Impact;
import com.ecotour.domains.impact.ImpactRepository;
import com.ecotour.domains.participation.MissionParticipation;
import com.ecotour.domains.participation.MissionVerification;
import com.ecotour.domains.participation.MissionVerificationRepository;
import com.ecotour.domains.participation.ParticipationService;
import com.ecotour.domains.participation.ParticipationStatus;
import com.ecotour.domains.participation.ParticipationType;
import com.ecotour.domains.participation.VerificationStatus;
import com.ecotour.domains.participation.VerificationType;
import com.ecotour.shared.domain.PublishStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Testcontainers
@Transactional
class CatalogSliceIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    CommunityRepository communities;
    @Autowired
    MissionRepository missions;
    @Autowired
    CollectionRepository collections;
    @Autowired
    CollectionMissionRepository collectionMissions;
    @Autowired
    ExperienceRepository experiences;
    @Autowired
    AvailabilityRuleRepository rules;
    @Autowired
    AvailabilitySlotRepository slots;
    @Autowired
    ScheduleOccurrenceRepository occurrences;
    @Autowired
    AvailabilityGenerationService generation;
    @Autowired
    ExperienceService experienceService;
    @Autowired
    UserRepository users;
    @Autowired
    BookingService bookings;
    @Autowired
    ParticipationService participations;
    @Autowired
    MissionVerificationRepository verifications;
    @Autowired
    ImpactRepository impacts;
    @Autowired
    JdbcTemplate jdbc;

    @Test
    void seedHuongPhungGraphExists() {
        Community community = communities.findBySlug("huong-phung").orElseThrow();
        Mission mission = missions.findBySlug("harvest-coffee-huong-phung").orElseThrow();
        Collection collection = collections.findBySlug("vietnam-coffee-journey").orElseThrow();
        User host = users.findByEmail("lan.host@example.com").orElseThrow();

        assertThat(community.getName()).isEqualTo("Hướng Phùng");
        assertThat(mission.getCommunity().getId()).isEqualTo(community.getId());
        assertThat(host.getRole()).isEqualTo(UserRole.HOST);
        assertThat(collectionMissions.findByCollectionId(collection.getId()))
                .extracting(link -> link.getMission().getId())
                .contains(mission.getId());

        List<Experience> hosted = experiences.findByMissionId(mission.getId());
        assertThat(hosted).hasSize(1);
        Experience experience = hosted.getFirst();
        assertThat(experience.getHost().getId()).isEqualTo(host.getId());
        assertThat(experience.getPrice()).isEqualByComparingTo("250000.00");
        assertThat(experience.getDefaultSlotCapacity()).isEqualTo(6);

        AvailabilityRule rule = rules.findByExperienceId(experience.getId()).getFirst();
        assertThat(rule.getMode()).isEqualTo(AvailabilityMode.RECURRING);
        assertThat(rule.getWeekdays()).containsExactlyInAnyOrder(DayOfWeek.SATURDAY, DayOfWeek.SUNDAY);
        assertThat(slots.findByRule_Id(rule.getId())).hasSize(2);

        List<ScheduleOccurrence> seeded = occurrences.findByExperienceId(experience.getId());
        assertThat(seeded).hasSize(4);
        assertThat(seeded).allMatch(item -> item.getCapacity() == 6);
        assertThat(jdbc.queryForObject(
                "select count(*) from bookings where experience_schedule_occurrence_id = ?",
                Integer.class,
                seeded.getFirst().getId()
        )).isZero();
    }

    @Test
    void communityOwnsMissions() {
        Fixture fixture = fixture("owns");
        assertThat(missions.findByCommunityId(fixture.community().getId()))
                .extracting(Mission::getId)
                .contains(fixture.mission().getId());
    }

    @Test
    void collectionMissionIsManyToMany() {
        Fixture fixture = fixture("m2m");
        Collection second = collections.save(new Collection(
                "Second Journey", unique("second"), null, PublishStatus.PUBLISHED));
        collectionMissions.save(new CollectionMission(fixture.collection(), fixture.mission(), 1));
        collectionMissions.save(new CollectionMission(second, fixture.mission(), 1));

        assertThat(collectionMissions.findByMissionId(fixture.mission().getId())).hasSize(2);
        assertThat(collectionMissions.findByCollectionId(fixture.collection().getId())).hasSize(1);
    }

    @Test
    void experienceBelongsToMissionAndHost() {
        Fixture fixture = fixture("exp");
        assertThat(experiences.findByMissionId(fixture.mission().getId()))
                .extracting(Experience::getId)
                .contains(fixture.experience().getId());
        assertThat(experiences.findByHostId(fixture.host().getId()))
                .extracting(Experience::getId)
                .contains(fixture.experience().getId());
        assertThat(fixture.experience().getPrice()).isEqualByComparingTo("250000.00");
        assertThat(fixture.experience().getDefaultSlotCapacity()).isEqualTo(10);
    }

    @Test
    void travelerCannotHostExperience() {
        Fixture fixture = fixture("bad-host");
        User traveler = users.save(new User(unique("traveler") + "@example.com", "hash", "Traveler"));
        assertThatThrownBy(() -> experienceService.create(
                fixture.mission(),
                traveler,
                "Illegal",
                null,
                new BigDecimal("1000.00"),
                "VND",
                4,
                PublishStatus.PUBLISHED
        )).isInstanceOf(HostRequiredException.class);
    }

    @Test
    void recurringAndSpecificDateRulesGenerateOccurrences() {
        Fixture fixture = fixture("gen");
        LocalDate saturday = LocalDate.of(2026, 10, 3);
        AvailabilityRule recurring = rules.save(new AvailabilityRule(
                fixture.experience(),
                AvailabilityMode.RECURRING,
                saturday,
                saturday.plusDays(1),
                List.of(DayOfWeek.SATURDAY, DayOfWeek.SUNDAY),
                List.of(),
                AvailabilityStatus.ACTIVE
        ));
        slots.save(new AvailabilitySlot(
                recurring, LocalTime.of(8, 0), LocalTime.of(10, 0), AvailabilityStatus.ACTIVE));
        slots.save(new AvailabilitySlot(
                recurring, LocalTime.of(14, 0), LocalTime.of(16, 0), AvailabilityStatus.ACTIVE));

        List<ScheduleOccurrence> recurringSlots = generation.generate(recurring.getId());
        assertThat(recurringSlots).hasSize(4);
        assertThat(recurringSlots).allMatch(item -> item.getCapacity() == 10);

        LocalDate specific = LocalDate.of(2026, 10, 12);
        AvailabilityRule dated = rules.save(new AvailabilityRule(
                fixture.experience(),
                AvailabilityMode.SPECIFIC_DATES,
                null,
                null,
                List.of(),
                List.of(specific),
                AvailabilityStatus.ACTIVE
        ));
        slots.save(new AvailabilitySlot(
                dated, LocalTime.of(9, 0), LocalTime.of(11, 0), AvailabilityStatus.ACTIVE));
        List<ScheduleOccurrence> datedSlots = generation.generate(dated.getId());
        assertThat(datedSlots).hasSize(1);
        assertThat(datedSlots.getFirst().getStartsAt())
                .isEqualTo(AvailabilityGenerationService.atZone(specific, LocalTime.of(9, 0)));
    }

    @Test
    void occurrenceCapacityCanOverrideDefaultSlotCapacity() {
        Fixture fixture = fixture("override");
        ScheduleOccurrence override = occurrences.save(new ScheduleOccurrence(
                fixture.experience(),
                null,
                Instant.now().plus(2, ChronoUnit.DAYS),
                Instant.now().plus(2, ChronoUnit.DAYS).plus(2, ChronoUnit.HOURS),
                2,
                OccurrenceStatus.AVAILABLE
        ));
        assertThat(override.getCapacity()).isEqualTo(2);
        assertThat(fixture.occurrence().getCapacity()).isEqualTo(10);
    }

    @Test
    void bookingSnapshotsPriceDiscountAndTotal() {
        Fixture fixture = fixture("price");
        User traveler = users.save(new User(unique("booker") + "@example.com", "hash", "Booker"));

        Booking discounted = bookings.createConfirmed(
                traveler,
                fixture.occurrence().getId(),
                2,
                new BigDecimal("50000.00"),
                "COFFEE10"
        );
        assertThat(discounted.getUnitPrice()).isEqualByComparingTo("250000.00");
        assertThat(discounted.getDiscountAmount()).isEqualByComparingTo("50000.00");
        assertThat(discounted.getVoucherCode()).isEqualTo("COFFEE10");
        assertThat(discounted.getTotalAmount()).isEqualByComparingTo("450000.00");

        Booking noDiscount = bookings.createConfirmed(
                users.save(new User(unique("plain") + "@example.com", "hash", "Plain")),
                fixture.occurrence().getId(),
                1,
                BigDecimal.ZERO,
                "IGNORED"
        );
        assertThat(noDiscount.getDiscountAmount()).isEqualByComparingTo("0.00");
        assertThat(noDiscount.getVoucherCode()).isNull();
        assertThat(noDiscount.getTotalAmount()).isEqualByComparingTo("250000.00");
        assertThat(noDiscount.getUnitPrice()).isEqualByComparingTo("250000.00");
    }

    @Test
    void historicalBookingPriceDoesNotFollowExperiencePrice() {
        Fixture fixture = fixture("hist");
        User traveler = users.save(new User(unique("hist") + "@example.com", "hash", "Hist"));
        Booking booking = bookings.createConfirmed(
                traveler, fixture.occurrence().getId(), 1, BigDecimal.ZERO, null);

        fixture.experience().updatePrice(new BigDecimal("999000.00"));
        experiences.saveAndFlush(fixture.experience());

        BigDecimal storedUnit = jdbc.queryForObject(
                "select unit_price from bookings where id = ?",
                BigDecimal.class,
                booking.getId()
        );
        BigDecimal storedTotal = jdbc.queryForObject(
                "select total_amount from bookings where id = ?",
                BigDecimal.class,
                booking.getId()
        );
        assertThat(storedUnit).isEqualByComparingTo("250000.00");
        assertThat(storedTotal).isEqualByComparingTo("250000.00");
    }

    @Test
    void confirmedBookingsCannotExceedOccurrenceCapacity() {
        Fixture fixture = fixture("cap");
        ScheduleOccurrence tight = occurrences.save(new ScheduleOccurrence(
                fixture.experience(),
                null,
                Instant.now().plus(3, ChronoUnit.DAYS),
                Instant.now().plus(3, ChronoUnit.DAYS).plus(2, ChronoUnit.HOURS),
                2,
                OccurrenceStatus.AVAILABLE
        ));
        User first = users.save(new User(unique("cap1") + "@example.com", "hash", "One"));
        bookings.createConfirmed(first, tight.getId(), 2, BigDecimal.ZERO, null);
        User second = users.save(new User(unique("cap2") + "@example.com", "hash", "Two"));
        assertThatThrownBy(() -> bookings.createConfirmed(second, tight.getId(), 1, BigDecimal.ZERO, null))
                .isInstanceOf(CapacityExceededException.class);
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void concurrentConfirmedBookingsDoNotOverbook() throws Exception {
        Fixture fixture = fixture("race");
        ScheduleOccurrence tight = occurrences.save(new ScheduleOccurrence(
                fixture.experience(),
                null,
                Instant.now().plus(4, ChronoUnit.DAYS),
                Instant.now().plus(4, ChronoUnit.DAYS).plus(2, ChronoUnit.HOURS),
                1,
                OccurrenceStatus.AVAILABLE
        ));
        User a = users.save(new User(unique("race-a") + "@example.com", "hash", "A"));
        User b = users.save(new User(unique("race-b") + "@example.com", "hash", "B"));
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger ok = new AtomicInteger();
        AtomicInteger rejected = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        pool.submit(() -> runBooking(start, a, tight.getId(), ok, rejected));
        pool.submit(() -> runBooking(start, b, tight.getId(), ok, rejected));
        start.countDown();
        pool.shutdown();
        assertThat(pool.awaitTermination(20, TimeUnit.SECONDS)).isTrue();
        assertThat(ok.get()).isEqualTo(1);
        assertThat(rejected.get()).isEqualTo(1);
    }

    @Test
    void bookedOccurrenceIsNotReplacedWhenRuleChanges() {
        Fixture fixture = fixture("protect");
        LocalDate date = LocalDate.of(2026, 11, 2);
        AvailabilityRule rule = rules.save(new AvailabilityRule(
                fixture.experience(),
                AvailabilityMode.SPECIFIC_DATES,
                null,
                null,
                List.of(),
                List.of(date),
                AvailabilityStatus.ACTIVE
        ));
        AvailabilitySlot morning = slots.save(new AvailabilitySlot(
                rule, LocalTime.of(8, 0), LocalTime.of(10, 0), AvailabilityStatus.ACTIVE));
        generation.generate(rule.getId());
        ScheduleOccurrence morningSlot = occurrences.findByAvailabilityRule_Id(rule.getId()).getFirst();
        Instant originalStart = morningSlot.getStartsAt();
        User traveler = users.save(new User(unique("keep") + "@example.com", "hash", "Keep"));
        bookings.createConfirmed(traveler, morningSlot.getId(), 1, BigDecimal.ZERO, null);

        morning.update(LocalTime.of(14, 0), LocalTime.of(16, 0), AvailabilityStatus.ACTIVE);
        slots.save(morning);
        generation.generate(rule.getId());

        ScheduleOccurrence stillThere = occurrences.findById(morningSlot.getId()).orElseThrow();
        assertThat(stillThere.getStartsAt()).isEqualTo(originalStart);
        assertThat(occurrences.findByAvailabilityRule_Id(rule.getId()))
                .extracting(ScheduleOccurrence::getStartsAt)
                .contains(originalStart, AvailabilityGenerationService.atZone(date, LocalTime.of(14, 0)));
    }

    @Test
    void selfGuidedParticipationHasNullBooking() {
        Fixture fixture = fixture("self");
        User traveler = users.save(new User(unique("self") + "@example.com", "hash", "Self"));
        MissionParticipation participation = participations.startSelfGuided(traveler, fixture.mission());
        assertThat(participation.getBooking()).isNull();
        assertThat(participation.getParticipationType()).isEqualTo(ParticipationType.SELF_GUIDED);
    }

    @Test
    void hostedParticipationKeepsBookingAndCompletesWithVerificationAndImpact() {
        Fixture fixture = fixture("hosted");
        User traveler = users.save(new User(unique("hosted") + "@example.com", "hash", "Hosted"));
        Booking booking = bookings.createConfirmed(
                traveler, fixture.occurrence().getId(), 1, BigDecimal.ZERO, null);
        MissionParticipation participation = participations.startHosted(
                traveler, fixture.mission(), booking);
        assertThat(participation.getBooking().getId()).isEqualTo(booking.getId());
        assertThat(participation.getParticipationType()).isEqualTo(ParticipationType.HOSTED);

        MissionVerification verification = participations.verifyAndComplete(
                participation, VerificationType.HOST, fixture.host(), "host-ok");
        assertThat(verification.getStatus()).isEqualTo(VerificationStatus.VERIFIED);
        assertThat(participation.getStatus()).isEqualTo(ParticipationStatus.COMPLETED);
        assertThat(participation.getCompletedAt()).isNotNull();
        assertThat(verifications.findByParticipationId(participation.getId())).hasSize(1);

        impacts.save(new Impact(
                participation,
                "COFFEE_KG",
                new BigDecimal("2.5000"),
                "kg",
                "bag-1",
                Map.of("note", "harvest")
        ));
        assertThat(impacts.findByParticipationId(participation.getId()))
                .extracting(Impact::getImpactType)
                .containsExactly("COFFEE_KG");
    }

    @Test
    void missionRequiresCommunityAtDatabase() {
        UUID id = UUID.randomUUID();
        Timestamp now = Timestamp.from(Instant.now());
        assertThatThrownBy(() -> jdbc.update("""
                        insert into missions (id, title, slug, status, created_at, updated_at)
                        values (?, ?, ?, ?, ?, ?)
                        """,
                id, "Orphan", unique("orphan"), "PUBLISHED", now, now))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void experienceRequiresMissionAtDatabase() {
        User host = users.save(new User(unique("host-orphan") + "@example.com", "hash", "Host", UserRole.HOST));
        UUID id = UUID.randomUUID();
        Timestamp now = Timestamp.from(Instant.now());
        assertThatThrownBy(() -> jdbc.update("""
                        insert into experiences
                          (id, host_id, title, price, currency, default_slot_capacity, status, created_at, updated_at)
                        values (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                id, host.getId(), "Orphan experience", new BigDecimal("1.00"), "VND", 1, "PUBLISHED", now, now))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private void runBooking(
            CountDownLatch start,
            User traveler,
            UUID occurrenceId,
            AtomicInteger ok,
            AtomicInteger rejected
    ) {
        try {
            start.await();
            bookings.createConfirmed(traveler, occurrenceId, 1, BigDecimal.ZERO, null);
            ok.incrementAndGet();
        } catch (CapacityExceededException ex) {
            rejected.incrementAndGet();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private Fixture fixture(String key) {
        String token = unique(key);
        Community community = communities.save(new Community(
                "Community " + token, token + "-community", null, PublishStatus.PUBLISHED));
        Mission mission = missions.save(new Mission(
                community, "Mission " + token, token + "-mission", null, PublishStatus.PUBLISHED));
        Collection collection = collections.save(new Collection(
                "Collection " + token, token + "-collection", null, PublishStatus.PUBLISHED));
        User host = users.save(new User(token + "-host@example.com", "hash", "Host " + token, UserRole.HOST));
        Experience experience = experienceService.create(
                mission,
                host,
                "Experience " + token,
                null,
                new BigDecimal("250000.00"),
                "VND",
                10,
                PublishStatus.PUBLISHED
        );
        ScheduleOccurrence occurrence = occurrences.save(new ScheduleOccurrence(
                experience,
                null,
                Instant.now().plus(1, ChronoUnit.DAYS),
                Instant.now().plus(1, ChronoUnit.DAYS).plus(2, ChronoUnit.HOURS),
                experience.getDefaultSlotCapacity(),
                OccurrenceStatus.AVAILABLE
        ));
        return new Fixture(community, mission, collection, host, experience, occurrence);
    }

    private static String unique(String key) {
        return key + "-" + UUID.randomUUID().toString().substring(0, 8);
    }

    private record Fixture(
            Community community,
            Mission mission,
            Collection collection,
            User host,
            Experience experience,
            ScheduleOccurrence occurrence
    ) {
    }
}
