package com.nagardrishti.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nagardrishti.entity.Project;
import com.nagardrishti.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProjectInsightService {

    private final ProjectRepository projectRepository;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String model;

    public List<String> generateInsightsForProject(String projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));

        if (apiKey == null || apiKey.isBlank()) {
            return fallbackInsights(project);
        }

        String prompt = """
                You are an infrastructure analyst for a Bengaluru civic portal.
                Analyze this database project record and write 3 concise, factual bullet insights
                (each 1 sentence, no markdown asterisks, grounded only in the provided data):

                ID: %s
                Name: %s
                Category: %s
                Status: %s
                Zone: %s
                Ward: %s
                Location: %s (postal code: %s)
                Completion: %s%%
                Budget Allocated: %s
                Awarded Value: %s
                Description: %s
                """.formatted(
                project.getId(),
                project.getName(),
                project.getCategory(),
                project.getStatus(),
                project.getZone(),
                project.getWard(),
                project.getLocation(),
                project.getPincode(),
                project.getCompletionPercentage(),
                project.getBudgetAllocated(),
                project.getAwardedValue(),
                project.getDescription()
        );

        try {
            RestClient restClient = RestClient.builder()
                    .baseUrl("https://generativelanguage.googleapis.com")
                    .build();

            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(Map.of("text", prompt)))
                    )
            );

            String responseBody = restClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1beta/models/" + model + ":generateContent")
                            .queryParam("key", apiKey)
                            .build())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            if (responseBody == null || responseBody.isBlank()) {
                return fallbackInsights(project);
            }

            JsonNode root = objectMapper.readTree(responseBody);
            String text = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText("");

            List<String> parsed = new ArrayList<>();
            for (String line : text.split("\\R")) {
                String cleaned = line.replaceFirst("^[-*•\\d.)\\s]+", "").trim();
                if (!cleaned.isEmpty()) {
                    parsed.add(cleaned);
                }
            }

            return parsed.isEmpty() ? fallbackInsights(project) : parsed;
        } catch (Exception ex) {
            return fallbackInsights(project);
        }
    }

    private List<String> fallbackInsights(Project project) {
        int pct = project.getCompletionPercentage() != null ? project.getCompletionPercentage() : 0;
        String area = project.getLocation() != null ? project.getLocation() : "Bengaluru";
        String status = project.getStatus() != null ? project.getStatus() : "IN_PROGRESS";
        return List.of(
                "Tracked at " + pct + "% completion with status " + status + " in " + area + ".",
                "Allocated budget is " + project.getBudgetAllocated() + " under " + project.getZone() + "."
        );
    }
}