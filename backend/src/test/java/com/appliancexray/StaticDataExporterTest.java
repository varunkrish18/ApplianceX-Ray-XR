package com.appliancexray;

import com.appliancexray.dto.ApiDtos.ApplianceCategoryDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("local")
class StaticDataExporterTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void exportStaticCatalogForGithubPages() throws Exception {
        Path outDir = Paths.get("..", "frontend", "public", "data").toAbsolutePath().normalize();
        Files.createDirectories(outDir);

        String appliancesJson = restTemplate.getForObject("/api/appliances", String.class);
        Files.writeString(outDir.resolve("appliances.json"), appliancesJson);

        String manufacturersJson = restTemplate.getForObject("/api/manufacturers", String.class);
        Files.writeString(outDir.resolve("manufacturers.json"), manufacturersJson);

        ApplianceCategoryDto[] cats = restTemplate.getForObject("/api/appliances", ApplianceCategoryDto[].class);
        if (cats != null) {
            for (ApplianceCategoryDto cat : cats) {
                if (cat.genericModelId() != null) {
                    String exploreJson = restTemplate.getForObject(
                            "/api/models/" + cat.genericModelId() + "/explore", String.class);
                    Files.writeString(outDir.resolve("explore_" + cat.genericModelId() + ".json"), exploreJson);
                }
            }
        }
    }
}
