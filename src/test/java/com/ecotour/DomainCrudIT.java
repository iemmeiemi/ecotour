package com.ecotour;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ecotour.domains.identity.User;
import com.ecotour.domains.identity.UserRepository;
import com.ecotour.domains.identity.UserRole;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class DomainCrudIT {

    private static final String COMMUNITY_ID = "b2222222-2222-4222-8222-222222222222";
    private static final String MISSION_ID = "c3333333-3333-4333-8333-333333333333";
    private static final String COLLECTION_ID = "d4444444-4444-4444-8444-444444444444";
    private static final String HOST_ID = "a1111111-1111-4111-8111-111111111111";
    private static final String EXPERIENCE_ID = "e5555555-5555-4555-8555-555555555555";
    private static final String OCCURRENCE_ID = "f6666666-6666-4666-8666-666666666666";

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @Autowired UserRepository users;
    @Autowired PasswordEncoder passwordEncoder;

    @Test
    void publicCatalogReadsPublishedSeed() throws Exception {
        mockMvc.perform(get("/api/v1/communities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug", hasItem("huong-phung")))
                .andExpect(jsonPath("$[*].name", hasItem("Hướng Phùng")));

        mockMvc.perform(get("/api/v1/communities/" + COMMUNITY_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("huong-phung"));

        mockMvc.perform(get("/api/v1/missions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug", hasItem("harvest-coffee-huong-phung")));

        mockMvc.perform(get("/api/v1/collections/" + COLLECTION_ID + "/missions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].missionSlug").value("harvest-coffee-huong-phung"));

        mockMvc.perform(get("/api/v1/experiences/" + EXPERIENCE_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Harvest Coffee with Ms. Lan"))
                .andExpect(jsonPath("$.price").value(250000.0))
                .andExpect(jsonPath("$.defaultSlotCapacity").value(6));

        mockMvc.perform(get("/api/v1/availability-rules"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].mode").value("RECURRING"));

        mockMvc.perform(get("/api/v1/schedule-occurrences/" + OCCURRENCE_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.capacity").value(6))
                .andExpect(jsonPath("$.status").value("AVAILABLE"));
    }

    @Test
    void writesAndPrivateReadsRequireAuth() throws Exception {
        mockMvc.perform(post("/api/v1/communities")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Nope",
                                  "slug": "nope",
                                  "status": "PUBLISHED"
                                }
                                """))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/bookings"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void draftCatalogIsHiddenFromAnonymousAndVisibleWhenSignedIn() throws Exception {
        String token = registerToken("draft-" + UUID.randomUUID() + "@example.com");
        String slug = "draft-" + UUID.randomUUID().toString().substring(0, 8);
        JsonNode created = json(mockMvc.perform(post("/api/v1/communities")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Draft Place",
                                  "slug": "%s",
                                  "status": "DRAFT"
                                }
                                """.formatted(slug)))
                .andExpect(status().isCreated())
                .andReturn());
        String id = created.path("id").asText();

        mockMvc.perform(get("/api/v1/communities/" + id))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/v1/communities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug", not(hasItem(slug))));
        mockMvc.perform(get("/api/v1/communities/" + id)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DRAFT"));
    }

    @Test
    void communityCrudRejectsDuplicateSlugAndFilledDelete() throws Exception {
        String token = registerToken("community-" + UUID.randomUUID() + "@example.com");
        String slug = "crud-" + UUID.randomUUID().toString().substring(0, 8);
        JsonNode created = json(mockMvc.perform(post("/api/v1/communities")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "CRUD Place",
                                  "slug": "%s",
                                  "description": "temp",
                                  "status": "PUBLISHED"
                                }
                                """.formatted(slug)))
                .andExpect(status().isCreated())
                .andReturn());
        String id = created.path("id").asText();

        mockMvc.perform(post("/api/v1/communities")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Other",
                                  "slug": "%s",
                                  "status": "PUBLISHED"
                                }
                                """.formatted(slug)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("slug_taken"));

        mockMvc.perform(put("/api/v1/communities/" + id)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "CRUD Place Updated",
                                  "slug": "%s",
                                  "description": "updated",
                                  "status": "PUBLISHED"
                                }
                                """.formatted(slug)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("CRUD Place Updated"));

        mockMvc.perform(delete("/api/v1/communities/" + COMMUNITY_ID)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("conflict"));

        mockMvc.perform(delete("/api/v1/communities/" + id)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void collectionCanLinkAndUnlinkMissions() throws Exception {
        String token = registerToken("collection-" + UUID.randomUUID() + "@example.com");
        String slug = "journey-" + UUID.randomUUID().toString().substring(0, 8);
        JsonNode created = json(mockMvc.perform(post("/api/v1/collections")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Side Journey",
                                  "slug": "%s",
                                  "status": "PUBLISHED"
                                }
                                """.formatted(slug)))
                .andExpect(status().isCreated())
                .andReturn());
        String collectionId = created.path("id").asText();

        mockMvc.perform(post("/api/v1/collections/" + collectionId + "/missions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "missionId": "%s", "sortOrder": 1 }
                                """.formatted(MISSION_ID)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.missionId").value(MISSION_ID));

        mockMvc.perform(get("/api/v1/collections/" + collectionId + "/missions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].missionSlug").value("harvest-coffee-huong-phung"));

        mockMvc.perform(delete("/api/v1/collections/" + collectionId + "/missions/" + MISSION_ID)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/v1/collections/" + collectionId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void experienceRequiresHostRole() throws Exception {
        JsonNode traveler = json(mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "password1",
                                  "displayName": "Traveler"
                                }
                                """.formatted("traveler-" + UUID.randomUUID() + "@example.com")))
                .andExpect(status().isCreated())
                .andReturn());
        String token = traveler.path("accessToken").asText();
        String travelerId = traveler.path("user").path("id").asText();

        mockMvc.perform(post("/api/v1/experiences")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionId": "%s",
                                  "hostId": "%s",
                                  "title": "Illegal host",
                                  "price": 1000,
                                  "currency": "VND",
                                  "defaultSlotCapacity": 2,
                                  "status": "PUBLISHED"
                                }
                                """.formatted(MISSION_ID, travelerId)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("host_required"));
    }

    @Test
    void bookingSnapshotsServerPriceAndIgnoresClientUnitPrice() throws Exception {
        String token = registerToken("book-" + UUID.randomUUID() + "@example.com");
        JsonNode booking = json(mockMvc.perform(post("/api/v1/schedule-occurrences/" + OCCURRENCE_ID + "/bookings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "quantity": 1,
                                  "unitPrice": 1,
                                  "discountAmount": 0,
                                  "voucherCode": "IGNORED"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn());

        assertThat(booking.path("unitPrice").decimalValue()).isEqualByComparingTo("250000.00");
        assertThat(booking.path("totalAmount").decimalValue()).isEqualByComparingTo("250000.00");
        assertThat(booking.path("voucherCode").isNull()).isTrue();
        assertThat(booking.path("status").asText()).isEqualTo("CONFIRMED");
    }

    @Test
    void confirmedBookingsCannotExceedOccurrenceCapacity() throws Exception {
        String token = registerToken("cap-" + UUID.randomUUID() + "@example.com");
        JsonNode experience = json(mockMvc.perform(post("/api/v1/experiences")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "missionId": "%s",
                                  "hostId": "%s",
                                  "title": "Tight capacity harvest",
                                  "price": 250000,
                                  "currency": "VND",
                                  "defaultSlotCapacity": 1,
                                  "status": "PUBLISHED"
                                }
                                """.formatted(MISSION_ID, HOST_ID)))
                .andExpect(status().isCreated())
                .andReturn());
        String experienceId = experience.path("id").asText();

        JsonNode rule = json(mockMvc.perform(post("/api/v1/availability-rules")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "experienceId": "%s",
                                  "mode": "SPECIFIC_DATES",
                                  "specificDates": ["2026-11-01"],
                                  "status": "ACTIVE"
                                }
                                """.formatted(experienceId)))
                .andExpect(status().isCreated())
                .andReturn());
        String ruleId = rule.path("id").asText();

        mockMvc.perform(post("/api/v1/availability-rules/" + ruleId + "/slots")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "startTime": "08:00:00",
                                  "endTime": "10:00:00",
                                  "status": "ACTIVE"
                                }
                                """))
                .andExpect(status().isCreated());

        JsonNode occurrences = json(mockMvc.perform(get("/api/v1/schedule-occurrences")
                        .param("experienceId", experienceId))
                .andExpect(status().isOk())
                .andReturn());
        String occurrenceId = occurrences.get(0).path("id").asText();
        assertThat(occurrences.get(0).path("capacity").asInt()).isEqualTo(1);

        mockMvc.perform(post("/api/v1/schedule-occurrences/" + occurrenceId + "/bookings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "quantity": 1 }
                                """))
                .andExpect(status().isCreated());

        String other = registerToken("cap2-" + UUID.randomUUID() + "@example.com");
        mockMvc.perform(post("/api/v1/schedule-occurrences/" + occurrenceId + "/bookings")
                        .header("Authorization", "Bearer " + other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "quantity": 1 }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("capacity_exceeded"));
    }

    @Test
    void participationCompleteAndImpactCrud() throws Exception {
        String token = registerToken("part-" + UUID.randomUUID() + "@example.com");
        String admin = adminToken();
        JsonNode booking = json(mockMvc.perform(post("/api/v1/schedule-occurrences/" + OCCURRENCE_ID + "/bookings")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "quantity": 1 }
                                """))
                .andExpect(status().isCreated())
                .andReturn());
        String bookingId = booking.path("id").asText();

        JsonNode hosted = json(mockMvc.perform(post("/api/v1/participations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "missionId": "%s", "bookingId": "%s" }
                                """.formatted(MISSION_ID, bookingId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.participationType").value("HOSTED"))
                .andReturn());
        String participationId = hosted.path("id").asText();

        mockMvc.perform(post("/api/v1/participations")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "missionId": "%s" }
                                """.formatted(MISSION_ID)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.participationType").value("SELF_GUIDED"));

        JsonNode verification = json(mockMvc.perform(post("/api/v1/participations/" + participationId + "/complete")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "verificationType": "EVIDENCE", "evidenceRef": "photo-1" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("VERIFIED"))
                .andReturn());

        mockMvc.perform(get("/api/v1/participations/" + participationId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        JsonNode impact = json(mockMvc.perform(post("/api/v1/impacts")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "participationId": "%s",
                                  "impactType": "COFFEE_KG",
                                  "value": 2.5,
                                  "unit": "kg",
                                  "evidenceRef": "bag-1",
                                  "metadata": { "note": "harvest" }
                                }
                                """.formatted(participationId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.impactType").value("COFFEE_KG"))
                .andReturn());
        String impactId = impact.path("id").asText();

        mockMvc.perform(put("/api/v1/impacts/" + impactId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "participationId": "%s",
                                  "impactType": "COFFEE_KG",
                                  "value": 3.0,
                                  "unit": "kg"
                                }
                                """.formatted(participationId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.value").value(3.0));

        mockMvc.perform(delete("/api/v1/participations/" + participationId)
                        .header("Authorization", "Bearer " + admin))
                .andExpect(status().isConflict());

        mockMvc.perform(delete("/api/v1/impacts/" + impactId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/v1/verifications/" + verification.path("id").asText())
                        .header("Authorization", "Bearer " + admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/v1/participations/" + participationId)
                        .header("Authorization", "Bearer " + admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(patch("/api/v1/bookings/" + bookingId)
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "CANCELLED" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    private String adminToken() throws Exception {
        String email = "crud-admin-" + UUID.randomUUID() + "@example.com";
        users.save(new User(email, passwordEncoder.encode("password1"), "Test Admin", UserRole.ADMIN));
        return json(mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", "password1"))))
                .andExpect(status().isOk()).andReturn()).path("accessToken").asText();
    }

    private String registerToken(String email) throws Exception {
        return json(mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "password1",
                                  "displayName": "Tester"
                                }
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andReturn())
                .path("accessToken")
                .asText();
    }

    private JsonNode json(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }
}
