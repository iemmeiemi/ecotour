package com.ecotour.domains.qr;

import com.ecotour.domains.catalog.experiences.Experience;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;
import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.catalog.missions.MissionRepository;
import com.ecotour.config.QrProperties;
import com.ecotour.domains.identity.User;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.domains.booking.Booking;
import com.ecotour.domains.booking.BookingRepository;
import com.ecotour.domains.booking.BookingStatus;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.domains.participation.MissionParticipation;
import com.ecotour.domains.participation.MissionParticipationRepository;
import com.ecotour.domains.participation.MissionVerification;
import com.ecotour.domains.participation.MissionVerificationRepository;
import com.ecotour.domains.participation.ParticipationStatus;
import com.ecotour.domains.participation.VerificationStatus;
import com.ecotour.domains.participation.VerificationType;
import com.ecotour.shared.api.ResourceNotFoundException;
import org.hibernate.Hibernate;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.Objects;

@Service
public class QrService {

    private final QrCodeRepository codes;
    private final QrCodeMissionRepository links;
    private final QrScanRepository scans;
    private final MissionRepository missions;
    private final ExperienceRepository experiences;
    private final MissionParticipationRepository participations;
    private final MissionVerificationRepository verifications;
    private final QrProperties properties;
    private final BookingRepository bookings;
    private final EntityManager entityManager;

    public QrService(
            QrCodeRepository codes,
            QrCodeMissionRepository links,
            QrScanRepository scans,
            MissionRepository missions,
            ExperienceRepository experiences,
            MissionParticipationRepository participations,
            MissionVerificationRepository verifications,
            QrProperties properties,
            BookingRepository bookings,
            EntityManager entityManager
    ) {
        this.codes = codes;
        this.links = links;
        this.scans = scans;
        this.missions = missions;
        this.experiences = experiences;
        this.participations = participations;
        this.verifications = verifications;
        this.properties = properties;
        this.bookings = bookings;
        this.entityManager = entityManager;
    }

    @Transactional
    public QrCode createForAdmin(User actor, QrApi.AdminCreateRequest request) {
        requireAdmin(actor);
        List<Mission> selected = requireMissions(request.missionIds());
        assertCreateRules(request.type(), request.scanLimit(), request.expiresAt());
        return persist(actor, QrSource.ADMIN, null, selected, request.type(), request.scanLimit(), request.expiresAt());
    }

    @Transactional
    public QrCode createForHost(User actor, UUID experienceId, QrApi.HostCreateRequest request) {
        Experience experience = experiences.findById(experienceId)
                .orElseThrow(() -> new ResourceNotFoundException("Experience"));
        if (actor.getRole() != UserRole.HOST || !actor.getId().equals(experience.getHost().getId())) {
            throw new QrForbiddenException("Only the Experience host can generate this QR");
        }
        assertCreateRules(request.type(), request.scanLimit(), request.expiresAt());
        Hibernate.initialize(experience.getMission());
        return persist(
                actor,
                QrSource.HOST,
                experience,
                List.of(experience.getMission()),
                request.type(),
                request.scanLimit(),
                request.expiresAt()
        );
    }

    @Transactional(readOnly = true)
    public List<QrCode> list(User actor) {
        if (actor.getRole() != UserRole.ADMIN && actor.getRole() != UserRole.HOST) {
            throw new QrForbiddenException("Only Admin or Host can list QR codes");
        }
        List<QrCode> items = actor.getRole() == UserRole.ADMIN
                ? codes.findAllByOrderByCreatedAtDesc()
                : codes.findByCreatedBy_IdOrderByCreatedAtDesc(actor.getId());
        items.forEach(this::initialize);
        return items;
    }

    @Transactional(readOnly = true)
    public QrCode get(User actor, UUID id) {
        QrCode qr = codes.findById(id).orElseThrow(() -> new ResourceNotFoundException("QR code"));
        assertCanManage(actor, qr);
        initialize(qr);
        return qr;
    }

    @Transactional
    public QrCode changeStatus(User actor, UUID id, QrStatus status) {
        QrCode qr = codes.findById(id).orElseThrow(() -> new ResourceNotFoundException("QR code"));
        assertCanManage(actor, qr);
        qr.changeStatus(status);
        initialize(qr);
        return qr;
    }

    @Transactional
    public QrApi.ScanResponse scan(String rawToken, UUID requestedMissionId, String idempotencyKey, User actor) {
        return scan(rawToken, requestedMissionId, idempotencyKey, actor, null);
    }

    @Transactional
    public QrApi.ScanResponse scan(String rawToken, UUID requestedMissionId, String idempotencyKey, User actor, UUID bookingId) {
        String token = extractToken(rawToken);
        if (token == null) {
            return QrApi.ScanResponse.invalid();
        }
        Optional<QrCode> locked = codes.lockByPublicToken(token);
        if (locked.isEmpty()) {
            return QrApi.ScanResponse.invalid();
        }
        QrCode qr = locked.get();
        List<Mission> linked = linkedMissions(qr.getId());

        String key = blankToNull(idempotencyKey);
        if (key != null) {
            key = UUID.nameUUIDFromBytes(((actor == null ? "guest" : actor.getId()) + ":" + requestedMissionId + ":" + bookingId + ":" + key).getBytes(StandardCharsets.UTF_8)).toString();
            Optional<QrScan> prior = scans.findByQrCode_IdAndIdempotencyKey(qr.getId(), key);
            if (prior.isPresent()) {
                return toScanResponse(prior.get(), linked);
            }
        }

        Instant now = Instant.now();
        if (qr.getStatus() == QrStatus.INACTIVE) {
            return persistScan(qr, actor, null, null, null, QrScanResult.INACTIVE, key, linked);
        }
        if (qr.expired(now)) {
            return persistScan(qr, actor, null, null, null, QrScanResult.EXPIRED, key, linked);
        }
        if (requestedMissionId != null && linked.stream().noneMatch(mission -> mission.getId().equals(requestedMissionId))) {
            return persistScan(qr, actor, null, null, null, QrScanResult.MISSION_MISMATCH, key, linked);
        }

        ParticipationMatch match = qr.getSource() == QrSource.HOST
                ? resolveHostedParticipation(actor, qr, bookingId)
                : resolveParticipation(actor, linked, requestedMissionId);
        if (qr.getSource() == QrSource.HOST && match.participation() == null) {
            return persistScan(qr, actor, null, null, null, QrScanResult.PENDING_ADDITIONAL_VERIFICATION, key, linked);
        }
        if (match.participation() != null) {
            Optional<MissionVerification> existing = verifications
                    .findByParticipation_IdAndVerificationTypeAndEvidenceRef(
                            match.participation().getId(),
                            VerificationType.QR_CODE,
                            qr.getPublicToken()
                    );
            if (existing.isPresent()) {
                return persistScan(
                        qr,
                        actor,
                        match.participation(),
                        match.participation().getMission(),
                        existing.get(),
                        QrScanResult.SUCCESS,
                        key,
                        linked
                );
            }
            if (match.participation().getStatus() == ParticipationStatus.COMPLETED) {
                return persistScan(qr, actor, null, null, null, QrScanResult.PENDING_ADDITIONAL_VERIFICATION, key, linked);
            }
        }

        if (qr.limitedUseExhausted()) {
            return persistScan(qr, actor, null, null, null, QrScanResult.SCAN_LIMIT_REACHED, key, linked);
        }

        if (actor != null && match.participation() == null && !match.ambiguous()) {
            return persistScan(
                    qr,
                    actor,
                    null,
                    null,
                    null,
                    QrScanResult.PENDING_ADDITIONAL_VERIFICATION,
                    key,
                    linked
            );
        }

        qr.incrementScanCount();

        MissionVerification verification = null;
        MissionParticipation participation = match.participation();
        Mission verifiedMission = participation == null ? null : participation.getMission();
        QrScanResult result = QrScanResult.SUCCESS;
        if (participation != null) {
            verification = verifications.save(new MissionVerification(
                    participation,
                    VerificationType.QR_CODE,
                    VerificationStatus.VERIFIED,
                    actor,
                    qr.getPublicToken(),
                    Map.of(
                            "qrCodeId", qr.getId().toString(),
                            "qrType", qr.getType().name(),
                            "source", qr.getSource().name()
                    ),
                    now
            ));
        } else if (match.ambiguous()) {
            result = QrScanResult.SUCCESS;
        }

        return persistScan(qr, actor, participation, verifiedMission, verification, result, key, linked);
    }

    private ParticipationMatch resolveHostedParticipation(User actor, QrCode qr, UUID bookingId) {
        if (actor == null || actor.getRole() != UserRole.TRAVELER || qr.getExperience() == null
                || !qr.getCreatedBy().getId().equals(qr.getExperience().getHost().getId())) return ParticipationMatch.none();
        var candidates = participations.findByUser_IdAndMissionIdOrderByCreatedAtDesc(actor.getId(), qr.getExperience().getMission().getId());
        for (MissionParticipation candidate : candidates) {
            Booking booking = candidate.getBooking();
            if (booking == null || (bookingId != null && !bookingId.equals(booking.getId()))) continue;
            if (!booking.getUser().getId().equals(actor.getId()) || !booking.getOccurrence().getExperience().getId().equals(qr.getExperience().getId())) continue;
            Booking fresh = bookings.lockById(booking.getId()).orElseThrow(() -> new ResourceNotFoundException("Booking"));
            entityManager.refresh(fresh);
            if (fresh.getStatus() != BookingStatus.CONFIRMED) continue;
            MissionParticipation locked = participations.lockById(candidate.getId()).orElseThrow();
            entityManager.refresh(locked);
            return new ParticipationMatch(locked, false);
        }
        return ParticipationMatch.none();
    }

    @Transactional
    public MissionParticipation complete(User actor, UUID participationId, UUID verificationId) {
        MissionVerification evidence = verifications.findById(verificationId).orElseThrow(() -> new ResourceNotFoundException("Verification"));
        MissionParticipation original = evidence.getParticipation();
        if (actor.getRole() != UserRole.TRAVELER || !original.getId().equals(participationId) || !original.getUser().getId().equals(actor.getId())
                || evidence.getVerificationType() != VerificationType.QR_CODE || evidence.getStatus() != VerificationStatus.VERIFIED) {
            throw new QrForbiddenException("A recorded QR verification for your participation is required");
        }
        QrCode qr = codes.lockByPublicToken(evidence.getEvidenceRef()).orElseThrow(() -> new ResourceNotFoundException("QR code"));
        if (qr.getSource() != QrSource.HOST || original.getBooking() == null || qr.getExperience() == null) throw new QrForbiddenException("A hosted booking verification is required");
        Booking booking = bookings.lockById(original.getBooking().getId()).orElseThrow(() -> new ResourceNotFoundException("Booking"));
        MissionParticipation participation = participations.lockById(participationId).orElseThrow();
        // Evidence loading may have cached these entities before another request acquired the lock.
        entityManager.refresh(booking);
        entityManager.refresh(participation);
        if (!booking.getUser().getId().equals(actor.getId()) || !Objects.equals(booking.getOccurrence().getExperience().getId(), qr.getExperience().getId())) throw new QrForbiddenException("Booking does not match this experience");
        if (participation.getStatus() == ParticipationStatus.COMPLETED) return participation;
        if (booking.getStatus() != BookingStatus.CONFIRMED || qr.getStatus() != QrStatus.ACTIVE || qr.expired(Instant.now())
                || !qr.getCreatedBy().getId().equals(qr.getExperience().getHost().getId())) {
            throw new ResourceConflictException("Booking or verification code is no longer valid. Ask your host for assistance.");
        }
        participation.markCompleted(Instant.now());
        return participations.save(participation);
    }

    @Transactional(readOnly = true)
    public QrApi.Response toResponse(QrCode qr) {
        List<QrApi.MissionSummary> missionSummaries = linkedMissions(qr.getId()).stream()
                .map(QrApi.MissionSummary::from)
                .toList();
        return new QrApi.Response(
                qr.getId(),
                qr.getPublicToken(),
                payloadUrl(qr.getPublicToken()),
                qr.getType(),
                qr.getStatus(),
                qr.getScanLimit(),
                qr.getScanCount(),
                qr.getExpiresAt(),
                qr.getSource(),
                qr.getCreatedBy().getId(),
                qr.getExperience() == null ? null : qr.getExperience().getId(),
                missionSummaries,
                qr.getCreatedAt(),
                qr.getUpdatedAt()
        );
    }

    private QrCode persist(
            User actor,
            QrSource source,
            Experience experience,
            List<Mission> selected,
            QrType type,
            Integer scanLimit,
            Instant expiresAt
    ) {
        Integer limit = type == QrType.LIMITED_USE ? scanLimit : null;
        Instant expiry = type == QrType.PERMANENT ? null : expiresAt;
        QrCode saved = codes.save(new QrCode(
                newPublicToken(),
                type,
                limit,
                expiry,
                actor,
                source,
                experience
        ));
        codes.flush();
        for (Mission mission : selected) {
            links.save(new QrCodeMission(saved, mission));
        }
        initialize(saved);
        return saved;
    }

    private QrApi.ScanResponse persistScan(
            QrCode qr,
            User actor,
            MissionParticipation participation,
            Mission mission,
            MissionVerification verification,
            QrScanResult result,
            String idempotencyKey,
            List<Mission> linked
    ) {
        QrScan scan = scans.save(new QrScan(
                qr,
                actor,
                participation,
                mission,
                verification,
                result,
                idempotencyKey
        ));
        return toScanResponse(scan, linked);
    }

    private QrApi.ScanResponse toScanResponse(QrScan scan, List<Mission> linked) {
        if (scan.getParticipation() != null) {
            Hibernate.initialize(scan.getParticipation());
        }
        if (scan.getVerification() != null) {
            Hibernate.initialize(scan.getVerification());
        }
        MissionParticipation participation = scan.getParticipation();
        MissionVerification verification = scan.getVerification();
        boolean recorded = verification != null;
        return new QrApi.ScanResponse(
                scan.getResult(),
                scan.getQrCode().getId(),
                linked.stream().map(QrApi.MissionSummary::from).toList(),
                verification == null ? null : verification.getId(),
                participation == null ? null : participation.getId(),
                participation == null ? null : participation.getStatus().name(),
                recorded,
                false,
                message(scan.getResult(), linked)
        );
    }

    private static String message(QrScanResult result, List<Mission> linked) {
        return switch (result) {
            case SUCCESS -> linked.size() > 1
                    ? "QR is valid for " + linked.size() + " missions. Completion is not applied automatically."
                    : "QR is valid. Completion is not applied automatically.";
            case INVALID -> "QR is invalid, unknown, or malformed.";
            case EXPIRED -> "QR has expired.";
            case SCAN_LIMIT_REACHED -> "QR scan limit has been reached.";
            case INACTIVE -> "QR is inactive.";
            case MISSION_MISMATCH -> "QR is not linked to the requested Mission.";
            case PENDING_ADDITIONAL_VERIFICATION ->
                    "QR is valid, but this scan is not enough to record verification.";
        };
    }

    private ParticipationMatch resolveParticipation(User actor, List<Mission> linked, UUID requestedMissionId) {
        if (actor == null || linked.isEmpty()) {
            return ParticipationMatch.none();
        }
        if (requestedMissionId != null) {
            return new ParticipationMatch(latestOpen(actor.getId(), requestedMissionId), false);
        }
        if (linked.size() == 1) {
            return new ParticipationMatch(latestOpen(actor.getId(), linked.getFirst().getId()), false);
        }
        List<MissionParticipation> open = new ArrayList<>();
        for (MissionParticipation participation : participations.findByUser_IdAndMissionIdIn(
                actor.getId(),
                linked.stream().map(Mission::getId).toList()
        )) {
            if (participation.getStatus() != ParticipationStatus.COMPLETED) {
                open.add(participation);
            }
        }
        if (open.size() == 1) {
            return new ParticipationMatch(open.getFirst(), false);
        }
        if (open.size() > 1) {
            return new ParticipationMatch(null, true);
        }
        return ParticipationMatch.none();
    }

    private MissionParticipation latestOpen(UUID userId, UUID missionId) {
        return participations.findByUser_IdAndMissionIdOrderByCreatedAtDesc(userId, missionId).stream()
                .filter(item -> item.getStatus() != ParticipationStatus.COMPLETED)
                .findFirst()
                .orElse(null);
    }

    private List<Mission> requireMissions(List<UUID> missionIds) {
        List<UUID> distinct = missionIds.stream().distinct().toList();
        List<Mission> found = missions.findAllById(distinct);
        if (found.size() != distinct.size()) {
            throw new ResourceNotFoundException("Mission");
        }
        return found;
    }

    private List<Mission> linkedMissions(UUID qrCodeId) {
        return links.findWithMissionByQrCodeId(qrCodeId).stream()
                .map(QrCodeMission::getMission)
                .toList();
    }

    private void initialize(QrCode qr) {
        Hibernate.initialize(qr.getCreatedBy());
        if (qr.getExperience() != null) {
            Hibernate.initialize(qr.getExperience());
        }
        linkedMissions(qr.getId());
    }

    private void assertCanManage(User actor, QrCode qr) {
        if (actor.getRole() == UserRole.ADMIN) {
            return;
        }
        if (actor.getRole() == UserRole.HOST && actor.getId().equals(qr.getCreatedBy().getId())) {
            return;
        }
        throw new QrForbiddenException("Not allowed to manage this QR code");
    }

    private static void requireAdmin(User actor) {
        if (actor.getRole() != UserRole.ADMIN) {
            throw new QrForbiddenException("Only Admin can create multi-mission QR codes");
        }
    }

    private static void assertCreateRules(QrType type, Integer scanLimit, Instant expiresAt) {
        if (type == QrType.PERMANENT) {
            if (scanLimit != null) {
                throw new IllegalArgumentException("permanent QR cannot have a scan limit");
            }
            if (expiresAt != null) {
                throw new IllegalArgumentException("permanent QR cannot expire");
            }
            return;
        }
        if (scanLimit == null || scanLimit < 1) {
            throw new IllegalArgumentException("limited-use QR requires scanLimit >= 1");
        }
    }

    private String payloadUrl(String publicToken) {
        String base = properties.publicBaseUrl() == null || properties.publicBaseUrl().isBlank()
                ? "http://localhost:3000"
                : properties.publicBaseUrl().replaceAll("/$", "");
        return base + "/scan?t=" + publicToken;
    }

    private static String newPublicToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    static String extractToken(String raw) {
        if (raw == null) {
            return null;
        }
        String value = raw.trim();
        if (value.isEmpty()) {
            return null;
        }
        int queryAt = value.indexOf('?');
        if (queryAt >= 0 || value.startsWith("http://") || value.startsWith("https://")) {
            try {
                URI uri = URI.create(value.contains("://") ? value : "http://local.invalid/" + value);
                String query = uri.getQuery();
                if (query != null) {
                    for (String part : query.split("&")) {
                        int eq = part.indexOf('=');
                        String name = eq < 0 ? part : part.substring(0, eq);
                        String val = eq < 0 ? "" : java.net.URLDecoder.decode(part.substring(eq + 1), StandardCharsets.UTF_8);
                        if ("t".equals(name) && !val.isBlank()) {
                            return val.trim();
                        }
                    }
                }
            } catch (IllegalArgumentException ignored) {
                return value;
            }
        }
        return value;
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private record ParticipationMatch(MissionParticipation participation, boolean ambiguous) {
        static ParticipationMatch none() {
            return new ParticipationMatch(null, false);
        }
    }
}
