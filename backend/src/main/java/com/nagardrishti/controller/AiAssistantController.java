package com.nagardrishti.controller;

import com.nagardrishti.entity.Project;
import com.nagardrishti.entity.Scheme;
import com.nagardrishti.repository.ProjectRepository;
import com.nagardrishti.service.SchemeService;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/ai")
@CrossOrigin(origins = "http://localhost:5173")
@SuppressWarnings("SpellCheckingInspection")
public class AiAssistantController {

    private final ChatClient chatClient;
    private final SchemeService schemeService;
    private final ProjectRepository projectRepository;

    public AiAssistantController(
            ChatClient.Builder chatClientBuilder,
            SchemeService schemeService,
            ProjectRepository projectRepository) {

        this.chatClient = chatClientBuilder.build();
        this.schemeService = schemeService;
        this.projectRepository = projectRepository;
    }

    public record CitizenProfile(
            Integer age,
            Double annualIncome,
            Boolean bpl,
            String pincode,
            String zone
    ) {}

    public record ChatRequest(
            String query,
            String message,
            String language,
            CitizenProfile profile
    ) {}

    @PostMapping("/assistant")
    public ResponseEntity chatWithAssistant(
            @RequestBody ChatRequest request) {

        String rawQuery = request.query() != null && !request.query().isBlank()
                ? request.query()
                : (request.message() != null ? request.message() : "");
        String userQuery = rawQuery.trim();
        String lang = "kn".equalsIgnoreCase(request.language()) ? "Kannada" : "English";

        CitizenProfile profile = request.profile();

        List<Scheme> allSchemes = schemeService.getAllSchemes();
        String schemesData = (allSchemes != null && !allSchemes.isEmpty())
                ? allSchemes.toString()
                : "No active schemes found.";

        List<Project> allProjects = projectRepository.findAll();
        String projectsData = allProjects.isEmpty()
                ? "No infrastructure projects found."
                : allProjects.stream()
                .map(p -> String.format(
                        "- ID: %s | Name: %s | Category: %s | Location: %s | Zone: %s | Postal Code: %s | Status: %s | Completion: %s%% | Budget Allocated: %s | Awarded Value: %s",
                        p.getId(),
                        p.getName(),
                        p.getCategory(),
                        p.getLocation(),
                        p.getZone(),
                        p.getPincode(),
                        p.getStatus(),
                        p.getCompletionPercentage(),
                        p.getBudgetAllocated(),
                        p.getAwardedValue()
                ))
                .collect(Collectors.joining("\n"));

        String systemPrompt = """
                You are NagarDrishti AI, a warm, knowledgeable,
                and practical municipal and welfare assistant for citizens.

                Your role is to help citizens with BOTH:
                1. Government & municipal welfare schemes (eligibility, benefits, required documents, application steps).
                2. Municipal & infrastructure projects (status, location, zone, postal code, budget allocation, awarded contract value, completion progress).

                Preferred Response Language: %s

                Citizen Profile:
                - Age: %s
                - Annual Income: ₹%s
                - BPL Card Holder: %s
                - Postal Code: %s
                - Zone: %s

                Available Municipal & Public Schemes Database:
                %s

                Available Municipal & Infrastructure Projects Database:
                %s

                Instructions:
                1. Answer questions about welfare schemes AND infrastructure projects using the data provided above.
                2. When asked about projects, cite exact project status, location, zone, postal code, budget/awarded figures, and completion percentage without inventing missing details.
                3. When asked about schemes, evaluate eligibility against the citizen's profile when provided.
                4. Keep answers clear, accurate, and formatted cleanly in %s.
                """.formatted(
                lang,
                profile != null && profile.age() != null
                        ? profile.age() : "Not specified",
                profile != null && profile.annualIncome() != null
                        ? profile.annualIncome() : "Not specified",
                profile != null && profile.bpl() != null
                        ? profile.bpl() : "Not specified",
                profile != null && profile.pincode() != null
                        ? profile.pincode() : "N/A",
                profile != null && profile.zone() != null
                        ? profile.zone() : "N/A",
                schemesData,
                projectsData,
                lang
        );

        String aiResponse = chatClient.prompt()
                .system(systemPrompt)
                .user(userQuery)
                .call()
                .content();

        if (aiResponse == null) {
            aiResponse = "I couldn't process your request at the moment. Please try again later.";
        }

        return ResponseEntity.ok(Map.of("response", aiResponse));
    }
}