package com.ecotour;

import com.ecotour.domains.identity.User;
import com.ecotour.domains.identity.UserRepository;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.domains.participation.ParticipationStatus;
import com.ecotour.domains.qr.QrScanResult;
import com.ecotour.domains.qr.QrService;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrence;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;
import com.ecotour.domains.catalog.schedules.OccurrenceStatus;
import java.time.Instant;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class QrIT {

    private static final String COMMUNITY_ID = "b2222222-2222-4222-8222-222222222222";
    private static final String MISSION_ID = "c3333333-3333-4333-8333-333333333333";
    private static final String EXPERIENCE_ID = "e5555555-5555-4555-8555-555555555555";

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    MockMvc mockMvc;
    @Autowired
    ObjectMapper objectMapper;
    @Autowired
    UserRepository users;
    @Autowired
    PasswordEncoder passwordEncoder;
    @Autowired
    JdbcTemplate jdbc;
    @Autowired
    QrService qrCodes;
    @Autowired ExperienceRepository experiences;
    @Autowired ScheduleOccurrenceRepository occurrences;

    @Test
    void hostedVerificationRequiresOwnConfirmedBookingAndCompletionIsExplicitAndIdempotent() throws Exception {
        HostFixture host = hostFixture();
        String traveler = registerToken("hosted-" + UUID.randomUUID() + "@example.com");
        String other = registerToken("other-" + UUID.randomUUID() + "@example.com");
        JsonNode booking = book(host, traveler);
        JsonNode code = hostCode(host);
        String token = code.path("publicToken").asText();
        scanHost(other, token, booking.path("id").asText(), "same-key")
                .andExpect(jsonPath("$.verificationRecorded").value(false));
        JsonNode scan = json(scanHost(traveler, token, booking.path("id").asText(), "same-key")
                .andExpect(jsonPath("$.verificationRecorded").value(true))
                .andExpect(jsonPath("$.completionChanged").value(false))
                .andExpect(jsonPath("$.participationStatus").value("STARTED")).andReturn());
        String id = scan.path("participationId").asText();
        String body = "{\"verificationId\":\"" + scan.path("verificationId").asText() + "\"}";
        mockMvc.perform(post("/api/v1/participations/" + id + "/qr-completion").header("Authorization", "Bearer " + other).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
        for (int i = 0; i < 2; i++) mockMvc.perform(post("/api/v1/participations/" + id + "/qr-completion").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));
        scanHost(traveler, token, booking.path("id").asText(), "new-attempt")
                .andExpect(jsonPath("$.verificationRecorded").value(true)).andExpect(jsonPath("$.participationStatus").value("COMPLETED"));
        assertThat(jdbc.queryForObject("select scan_count from qr_codes where id = ?", Integer.class, UUID.fromString(code.path("id").asText()))).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from mission_verifications where participation_id = ?", Integer.class, UUID.fromString(id))).isEqualTo(1);
        mockMvc.perform(get("/api/v1/bookings/" + booking.path("id").asText()).header("Authorization", "Bearer " + other)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/participations/" + id).header("Authorization", "Bearer " + other)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/verifications/" + scan.path("verificationId").asText()).header("Authorization", "Bearer " + other)).andExpect(status().isForbidden());
    }

    @Test
    void hostedCodeRejectsSelfGuidedCancelledAndOtherExperienceBookings() throws Exception {
        HostFixture host = hostFixture();
        HostFixture otherHost = hostFixture();
        String traveler = registerToken("hosted-reject-" + UUID.randomUUID() + "@example.com");
        mockMvc.perform(post("/api/v1/participations").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content("{\"missionId\":\"" + MISSION_ID + "\"}")).andExpect(status().isCreated());
        JsonNode code = hostCode(host);
        String token = code.path("publicToken").asText();
        scanHost(traveler, token, null, "self-guided").andExpect(jsonPath("$.verificationRecorded").value(false));
        JsonNode wrong = book(otherHost, traveler);
        scanHost(traveler, token, wrong.path("id").asText(), "wrong-experience").andExpect(jsonPath("$.verificationRecorded").value(false));
        JsonNode cancelled = book(host, traveler);
        jdbc.update("update bookings set status = 'CANCELLED' where id = ?", UUID.fromString(cancelled.path("id").asText()));
        scanHost(traveler, token, cancelled.path("id").asText(), "cancelled").andExpect(jsonPath("$.verificationRecorded").value(false));
        assertThat(jdbc.queryForObject("select scan_count from qr_codes where id = ?", Integer.class, UUID.fromString(code.path("id").asText()))).isZero();
    }

    @Test
    void revocationBetweenScanAndContinueDoesNotCompleteMission() throws Exception {
        HostFixture host = hostFixture();
        String traveler = registerToken("revoke-" + UUID.randomUUID() + "@example.com");
        JsonNode booking = book(host, traveler); JsonNode code = hostCode(host);
        JsonNode scan = json(scanHost(traveler, code.path("publicToken").asText(), booking.path("id").asText(), "first").andReturn());
        jdbc.update("update qr_codes set status = 'INACTIVE' where id = ?", UUID.fromString(code.path("id").asText()));
        mockMvc.perform(post("/api/v1/participations/" + scan.path("participationId").asText() + "/qr-completion").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content("{\"verificationId\":\"" + scan.path("verificationId").asText() + "\"}"))
                .andExpect(status().isConflict());
        mockMvc.perform(post("/api/v1/participations/" + scan.path("participationId").asText() + "/complete").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content("{\"verificationType\":\"QR_CODE\",\"evidenceRef\":\"invented\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void hostWorkspaceIsRoleAndOwnershipScoped() throws Exception {
        HostFixture host = hostFixture(); HostFixture other = hostFixture();
        String traveler = registerToken("workspace-" + UUID.randomUUID() + "@example.com");
        JsonNode booking = book(host, traveler);
        JsonNode workspace = json(mockMvc.perform(get("/api/v1/host/workspace").header("Authorization", "Bearer " + host.token())).andExpect(status().isOk()).andReturn());
        assertThat(workspace.path("experiences")).hasSize(1);
        assertThat(workspace.path("bookings").get(0).path("booking").path("id").asText()).isEqualTo(booking.path("id").asText());
        mockMvc.perform(get("/api/v1/host/workspace").header("Authorization", "Bearer " + traveler)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/host/workspace").header("Authorization", "Bearer " + other.token())).andExpect(jsonPath("$.bookings.length()").value(0));
    }

    @Test
    void directMutationsRequireAdminEvenForBookingOwnerAndExperienceHost() throws Exception {
        HostFixture host = hostFixture();
        String traveler = registerToken("mutation-" + UUID.randomUUID() + "@example.com");
        JsonNode booking = book(host, traveler);
        JsonNode code = hostCode(host);
        JsonNode scan = json(scanHost(traveler, code.path("publicToken").asText(), booking.path("id").asText(), "mutation-scan").andReturn());
        for (String actor : java.util.List.of(traveler, host.token())) {
            mockMvc.perform(patch("/api/v1/bookings/" + booking.path("id").asText()).header("Authorization", "Bearer " + actor).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"COMPLETED\"}"))
                    .andExpect(status().isForbidden());
            for (String path : java.util.List.of("bookings/" + booking.path("id").asText(), "participations/" + scan.path("participationId").asText(), "verifications/" + scan.path("verificationId").asText())) {
                mockMvc.perform(delete("/api/v1/" + path).header("Authorization", "Bearer " + actor)).andExpect(status().isForbidden());
            }
        }
        mockMvc.perform(patch("/api/v1/bookings/" + booking.path("id").asText()).header("Authorization", "Bearer " + adminToken()).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"CANCELLED\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/v1/participations/" + scan.path("participationId").asText() + "/qr-completion").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content("{\"verificationId\":\"" + scan.path("verificationId").asText() + "\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void expiredCodeBetweenScanAndContinueDoesNotComplete() throws Exception {
        HostFixture host = hostFixture();
        String traveler = registerToken("expiry-" + UUID.randomUUID() + "@example.com");
        JsonNode booking = book(host, traveler); JsonNode code = hostCode(host);
        JsonNode scan = json(scanHost(traveler, code.path("publicToken").asText(), booking.path("id").asText(), "expiry-scan").andReturn());
        jdbc.update("update qr_codes set expires_at = ? where id = ?", java.sql.Timestamp.from(Instant.now().minusSeconds(60)), UUID.fromString(code.path("id").asText()));
        mockMvc.perform(post("/api/v1/participations/" + scan.path("participationId").asText() + "/qr-completion").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content("{\"verificationId\":\"" + scan.path("verificationId").asText() + "\"}"))
                .andExpect(status().isConflict());
        mockMvc.perform(get("/api/v1/participations/" + scan.path("participationId").asText()).header("Authorization", "Bearer " + traveler)).andExpect(jsonPath("$.status").value("STARTED"));
    }

    private JsonNode book(HostFixture host, String traveler) throws Exception {
        var occurrence = occurrences.save(new ScheduleOccurrence(experiences.getReferenceById(UUID.fromString(host.experienceId())), null, Instant.now().plusSeconds(3600), Instant.now().plusSeconds(7200), 6, OccurrenceStatus.AVAILABLE));
        return json(mockMvc.perform(post("/api/v1/schedule-occurrences/" + occurrence.getId() + "/bookings").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content("{\"quantity\":2}"))
                .andExpect(status().isCreated()).andReturn());
    }

    private JsonNode hostCode(HostFixture host) throws Exception {
        return json(mockMvc.perform(post("/api/v1/experiences/" + host.experienceId() + "/qr-codes").header("Authorization", "Bearer " + host.token()).contentType(MediaType.APPLICATION_JSON).content("{\"type\":\"LIMITED_USE\",\"scanLimit\":2}"))
                .andExpect(status().isCreated()).andReturn());
    }

    private org.springframework.test.web.servlet.ResultActions scanHost(String traveler, String token, String bookingId, String key) throws Exception {
        var body = new java.util.HashMap<String, String>(); body.put("token", token); body.put("idempotencyKey", key);
        if (bookingId != null) body.put("bookingId", bookingId);
        return mockMvc.perform(post("/api/v1/qr-codes/scans").header("Authorization", "Bearer " + traveler).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(body))).andExpect(status().isOk());
    }

    @Test
    void adminCanGenerateMultiMissionLimitedUseQr() throws Exception {
        String admin = adminToken();
        String secondMissionId = createMission(admin, "qr-second-" + UUID.randomUUID().toString().substring(0, 8));

        JsonNode created = json(mockMvc.perform(post("/api/v1/qr-codes")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionIds": ["%s", "%s"],
                                  "type": "LIMITED_USE",
                                  "scanLimit": 10
                                }
                                """.formatted(MISSION_ID, secondMissionId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("LIMITED_USE"))
                .andExpect(jsonPath("$.scanLimit").value(10))
                .andExpect(jsonPath("$.expiresAt").value(nullValue()))
                .andExpect(jsonPath("$.missions.length()").value(2))
                .andReturn());

        assertThat(created.path("publicToken").asText()).isNotBlank();
        assertThat(created.path("payloadUrl").asText()).contains("/scan?t=");
        assertThat(created.path("publicToken").asText()).doesNotContain("@");
    }

    @Test
    void hostGenerateDerivesMissionFromExperience() throws Exception {
        HostFixture host = hostFixture();
        JsonNode created = json(mockMvc.perform(post("/api/v1/experiences/" + host.experienceId() + "/qr-codes")
                        .header("Authorization", "Bearer " + host.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "type": "PERMANENT" }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("PERMANENT"))
                .andExpect(jsonPath("$.scanLimit").value(nullValue()))
                .andExpect(jsonPath("$.expiresAt").value(nullValue()))
                .andExpect(jsonPath("$.experienceId").value(host.experienceId()))
                .andExpect(jsonPath("$.missions.length()").value(1))
                .andReturn());
        assertThat(created.path("missions").get(0).path("id").asText()).isEqualTo(MISSION_ID);
    }

    @Test
    void unauthorizedUserCannotGenerateQr() throws Exception {
        String traveler = registerToken("traveler-qr-" + UUID.randomUUID() + "@example.com");
        mockMvc.perform(post("/api/v1/qr-codes")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionIds": ["%s"],
                                  "type": "LIMITED_USE",
                                  "scanLimit": 1
                                }
                                """.formatted(MISSION_ID)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("forbidden"));

        mockMvc.perform(post("/api/v1/experiences/" + EXPERIENCE_ID + "/qr-codes")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "type": "PERMANENT" }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void guestCanScanValidQrWithoutLogin() throws Exception {
        String token = createLimitedQr(adminToken(), 5).path("publicToken").asText();
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("SUCCESS"))
                .andExpect(jsonPath("$.verificationRecorded").value(false))
                .andExpect(jsonPath("$.completionChanged").value(false))
                .andExpect(jsonPath("$.missions[0].id").value(MISSION_ID));
    }

    @Test
    void invalidExpiredInactiveMismatchAndLimitAreRepresented() throws Exception {
        String admin = adminToken();
        JsonNode created = createLimitedQr(admin, 1);
        String qrId = created.path("id").asText();
        String token = created.path("publicToken").asText();

        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "not-a-real-token" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("INVALID"));

        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s", "missionId": "%s" }
                                """.formatted(token, UUID.randomUUID())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("MISSION_MISMATCH"));

        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("SUCCESS"));
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("SCAN_LIMIT_REACHED"));

        mockMvc.perform(patch("/api/v1/qr-codes/" + qrId)
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "INACTIVE" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INACTIVE"));
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("INACTIVE"));

        JsonNode expiring = createLimitedQr(admin, 3);
        jdbc.update(
                "update qr_codes set expires_at = now() - interval '1 hour' where id = ?",
                UUID.fromString(expiring.path("id").asText())
        );
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(expiring.path("publicToken").asText())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("EXPIRED"));
    }

    @Test
    void permanentQrCanBeScannedRepeatedly() throws Exception {
        String admin = adminToken();
        JsonNode created = json(mockMvc.perform(post("/api/v1/qr-codes")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionIds": ["%s"],
                                  "type": "PERMANENT"
                                }
                                """.formatted(MISSION_ID)))
                .andExpect(status().isCreated())
                .andReturn());
        String token = created.path("publicToken").asText();
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(jsonPath("$.result").value("SUCCESS"));
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(jsonPath("$.result").value("SUCCESS"));
    }

    @Test
    void authenticatedScanRecordsVerificationWithoutCompleting() throws Exception {
        String traveler = registerToken("qr-part-" + UUID.randomUUID() + "@example.com");
        JsonNode participation = json(mockMvc.perform(post("/api/v1/participations")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "missionId": "%s" }
                                """.formatted(MISSION_ID)))
                .andExpect(status().isCreated())
                .andReturn());
        String participationId = participation.path("id").asText();
        String token = createLimitedQr(adminToken(), 5).path("publicToken").asText();

        JsonNode scan = json(mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("SUCCESS"))
                .andExpect(jsonPath("$.verificationRecorded").value(true))
                .andExpect(jsonPath("$.completionChanged").value(false))
                .andReturn());
        assertThat(scan.path("participationId").asText()).isEqualTo(participationId);
        assertThat(scan.path("participationStatus").asText()).isEqualTo(ParticipationStatus.STARTED.name());

        mockMvc.perform(get("/api/v1/participations/" + participationId)
                        .header("Authorization", "Bearer " + traveler))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("STARTED"));

        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s", "idempotencyKey": "retry-1" }
                                """.formatted(token)))
                .andExpect(jsonPath("$.result").value("SUCCESS"));
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s", "idempotencyKey": "retry-1" }
                                """.formatted(token)))
                .andExpect(jsonPath("$.result").value("SUCCESS"))
                .andExpect(jsonPath("$.verificationRecorded").value(true));
    }

    @Test
    void signedInTravelerWithoutParticipationGetsPendingAdditionalVerification() throws Exception {
        String traveler = registerToken("qr-pending-" + UUID.randomUUID() + "@example.com");
        String token = createLimitedQr(adminToken(), 4).path("publicToken").asText();
        mockMvc.perform(post("/api/v1/qr-codes/scans")
                        .header("Authorization", "Bearer " + traveler)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "token": "%s" }
                                """.formatted(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("PENDING_ADDITIONAL_VERIFICATION"))
                .andExpect(jsonPath("$.verificationRecorded").value(false))
                .andExpect(jsonPath("$.completionChanged").value(false));
    }

    @Test
    void concurrentFinalSlotScansDoNotExceedLimit() throws Exception {
        String token = createLimitedQr(adminToken(), 1).path("publicToken").asText();
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger success = new AtomicInteger();
        AtomicInteger rejected = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        pool.submit(() -> runScan(start, token, success, rejected));
        pool.submit(() -> runScan(start, token, success, rejected));
        start.countDown();
        pool.shutdown();
        assertThat(pool.awaitTermination(20, TimeUnit.SECONDS)).isTrue();
        assertThat(success.get()).isEqualTo(1);
        assertThat(rejected.get()).isEqualTo(1);
    }

    @Test
    void generationRequiresAuthentication() throws Exception {
        mockMvc.perform(post("/api/v1/qr-codes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionIds": ["%s"],
                                  "type": "PERMANENT"
                                }
                                """.formatted(MISSION_ID)))
                .andExpect(status().isUnauthorized());
    }

    private void runScan(CountDownLatch start, String token, AtomicInteger success, AtomicInteger rejected) {
        try {
            start.await();
            var result = qrCodes.scan(token, null, UUID.randomUUID().toString(), null);
            if (result.result() == QrScanResult.SUCCESS) {
                success.incrementAndGet();
            } else if (result.result() == QrScanResult.SCAN_LIMIT_REACHED) {
                rejected.incrementAndGet();
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private JsonNode createLimitedQr(String adminToken, int limit) throws Exception {
        return json(mockMvc.perform(post("/api/v1/qr-codes")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionIds": ["%s"],
                                  "type": "LIMITED_USE",
                                  "scanLimit": %d
                                }
                                """.formatted(MISSION_ID, limit)))
                .andExpect(status().isCreated())
                .andReturn());
    }

    private String createMission(String token, String slug) throws Exception {
        return json(mockMvc.perform(post("/api/v1/missions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "communityId": "%s",
                                  "title": "QR Extra Mission",
                                  "slug": "%s",
                                  "status": "PUBLISHED"
                                }
                                """.formatted(COMMUNITY_ID, slug)))
                .andExpect(status().isCreated())
                .andReturn())
                .path("id")
                .asText();
    }

    private HostFixture hostFixture() throws Exception {
        String email = "host-qr-" + UUID.randomUUID() + "@example.com";
        User host = users.save(new User(email, passwordEncoder.encode("password1"), "QR Host", UserRole.HOST));
        String token = login(email);
        JsonNode experience = json(mockMvc.perform(post("/api/v1/experiences")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionId": "%s",
                                  "hostId": "%s",
                                  "title": "QR Host Experience",
                                  "price": 1000,
                                  "currency": "VND",
                                  "defaultSlotCapacity": 4,
                                  "status": "PUBLISHED"
                                }
                                """.formatted(MISSION_ID, host.getId())))
                .andExpect(status().isCreated())
                .andReturn());
        return new HostFixture(token, experience.path("id").asText());
    }

    private String adminToken() throws Exception {
        String email = "admin-qr-" + UUID.randomUUID() + "@example.com";
        users.save(new User(email, passwordEncoder.encode("password1"), "QR Admin", UserRole.ADMIN));
        return login(email);
    }

    private String registerToken(String email) throws Exception {
        return json(mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "password1",
                                  "displayName": "QR Tester"
                                }
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andReturn())
                .path("accessToken")
                .asText();
    }

    private String login(String email) throws Exception {
        return json(mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "password1"
                                }
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn())
                .path("accessToken")
                .asText();
    }

    private JsonNode json(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private record HostFixture(String token, String experienceId) {
    }
}
