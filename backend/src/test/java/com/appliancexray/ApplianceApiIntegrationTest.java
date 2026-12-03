package com.appliancexray;

import com.appliancexray.dto.ApiDtos.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("local")
class ApplianceApiIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void allFourApplianceCategoriesHaveGeneric3dModels() {
        ResponseEntity<ApplianceCategoryDto[]> resp =
                restTemplate.getForEntity("/api/appliances", ApplianceCategoryDto[].class);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        ApplianceCategoryDto[] cats = resp.getBody();
        assertThat(cats).isNotNull().hasSize(4);

        for (ApplianceCategoryDto cat : cats) {
            assertThat(cat.generic3dReady()).isTrue();
            assertThat(cat.genericModelId()).isNotNull();
            assertThat(cat.genericPartCount()).isGreaterThanOrEqualTo(19);
        }
    }

    @Test
    void unknownOrUnmodeledManufacturerModelNeverFakesExactModel() {
        ModelSearchRequest req = new ModelSearchRequest("washing-machine", "Samsung", "WW80T504DAN");
        ResponseEntity<ModelSearchResponse> resp =
                restTemplate.postForEntity("/api/models/search", req, ModelSearchResponse.class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        ModelSearchResponse body = resp.getBody();
        assertThat(body).isNotNull();
        assertThat(body.exact3dModelAvailable()).isFalse();
        assertThat(body.statusTitle()).isEqualTo("Exact 3D model unavailable");
        assertThat(body.exactModel()).isNull();
        assertThat(body.genericAlternativeModel()).isNotNull();
        assertThat(body.genericAlternativeModel().isGeneric()).isTrue();
    }

    @Test
    void washingMachineExplorationPayloadContainsDeepMotorHierarchyAndConnections() {
        ModelSearchResponse search = restTemplate.postForObject(
                "/api/models/search",
                new ModelSearchRequest("washing-machine", "Samsung", "WW80T504DAN"),
                ModelSearchResponse.class
        );
        Long genericId = search.genericAlternativeModel().id();

        ResponseEntity<ApplianceExplorationPayload> resp = restTemplate.getForEntity(
                "/api/models/" + genericId + "/explore?requestedManufacturer=Samsung&requestedModelNumber=WW80T504DAN",
                ApplianceExplorationPayload.class
        );
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        ApplianceExplorationPayload payload = resp.getBody();
        assertThat(payload).isNotNull();
        assertThat(payload.totalComponents()).isEqualTo(40);
        assertThat(payload.maxDepth()).isEqualTo(3);
        assertThat(payload.connectionEdges()).isNotEmpty();

        ComponentNodeDto motor = payload.rootComponent().children().stream()
                .filter(c -> "wm_motor_assembly".equals(c.objectNodeName()))
                .findFirst()
                .orElseThrow();

        ComponentNodeDto rotor = motor.children().stream()
                .filter(c -> "wm_rotor".equals(c.objectNodeName()))
                .findFirst()
                .orElseThrow();

        assertThat(rotor.children()).extracting(ComponentNodeDto::objectNodeName)
                .contains("wm_rotor_shaft", "wm_rotor_magnets", "wm_rotor_hub");
    }
}
