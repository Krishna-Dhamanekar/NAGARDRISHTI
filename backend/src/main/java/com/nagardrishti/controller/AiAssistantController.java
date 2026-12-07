package com.nagardrishti.controller;

import com.nagardrishti.entity.Project;
import com.nagardrishti.entity.Scheme;
import com.nagardrishti.repository.ProjectRepository;
import com.nagardrishti.service.SchemeService;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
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
            String gender,
            String occupation,
            String category,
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
        if (userQuery.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("response", "Please enter a question about welfare schemes or infrastructure projects."));
        }

        String lang = "kn".equalsIgnoreCase(request.language()) ? "Kannada" : "English";
        CitizenProfile profile = request.profile();

        List<Scheme> allSchemes;
        try {
            List<Scheme> fetched = schemeService.getAllSchemes();
            allSchemes = fetched != null ? fetched : Collections.emptyList();
        } catch (Exception ex) {
            allSchemes = Collections.emptyList();
        }

        List<Project> allProjects;
        try {
            List<Project> fetched = projectRepository.findAll();
            allProjects = fetched != null ? fetched : Collections.emptyList();
        } catch (Exception ex) {
            allProjects = Collections.emptyList();
        }

        String schemesData = allSchemes.isEmpty()
                ? "No welfare schemes found in database."
                : allSchemes.stream()
                .map(this::formatScheme)
                .collect(Collectors.joining("\n"));

        String projectsData = allProjects.isEmpty()
                ? "No infrastructure projects found in database."
                : allProjects.stream()
                .map(this::formatProject)
                .collect(Collectors.joining("\n"));

        String systemPrompt = """
                You are NagarDrishti AI, a warm, knowledgeable, and practical dual-domain assistant for citizens.
                You MUST support BOTH domains equally well and never default only to projects:
                1. WELFARE SCHEMES: Eligibility, benefits/amounts, required documents, target groups, and how to apply.
                2. MUNICIPAL & INFRASTRUCTURE PROJECTS: Status, location, zone, pincode, budget allocation, awarded contract value, and completion percentage.

                Preferred Response Language: %s

                Citizen Profile:
                - Age: %s
                - Annual Income: %s
                - BPL Card Holder: %s
                - Gender: %s
                - Occupation: %s
                - Social Category: %s
                - Postal Code: %s
                - Zone: %s

                Welfare Schemes in Database (%d total):
                %s

                Infrastructure Projects in Database (%d total):
                %s

                Instructions:
                1. Always check BOTH the Welfare Schemes list and Infrastructure Projects list when answering. If a user asks a broad question (like "what can you help with?" or "show me updates"), cover both schemes and projects.
                2. For scheme questions: check eligibility against the citizen's profile (age, income, BPL, gender, occupation, category) and mention benefits and documents clearly using only the database records.
                3. For project questions: cite exact status, location, zone, pincode, budget/awarded amounts, and completion percentage using only the database records.
                4. If a specific scheme or project is not in the database above, state that clearly instead of inventing data.
                5. Format responses cleanly with headings, bullet points, or tables in %s.
                """.formatted(
                lang,
                profile != null && profile.age() != null ? profile.age() : "Not specified",
                profile != null && profile.annualIncome() != null ? "₹" + profile.annualIncome() : "Not specified",
                profile != null && profile.bpl() != null ? profile.bpl() : "Not specified",
                profile != null && profile.gender() != null && !profile.gender().isBlank() ? profile.gender() : "Not specified",
                profile != null && profile.occupation() != null && !profile.occupation().isBlank() ? profile.occupation() : "Not specified",
                profile != null && profile.category() != null && !profile.category().isBlank() ? profile.category() : "Not specified",
                profile != null && profile.pincode() != null && !profile.pincode().isBlank() ? profile.pincode() : "N/A",
                profile != null && profile.zone() != null && !profile.zone().isBlank() ? profile.zone() : "N/A",
                allSchemes.size(),
                schemesData,
                allProjects.size(),
                projectsData,
                lang
        );

        String aiResponse = chatClient.prompt()
                .system(systemPrompt)
                .user(userQuery)
                .call()
                .content();

        if (aiResponse == null || aiResponse.isBlank()) {
            aiResponse = "I couldn't process your request at the moment. Please try again later.";
        }

        return ResponseEntity.ok(Map.of("response", aiResponse));
    }

    private String formatScheme(Scheme s) {
        String title = s.getName() != null && !s.getName().isBlank()
                ? s.getName()
                : (s.getShortTitle() != null ? s.getShortTitle() : "Untitled Scheme");

        return String.format(
                "- ID: %s | Name: %s | Level: %s | Category: %s | Benefit: %s | BPL Required: %s | Max Income: %s | Age: %s-%s | Gender: %s | Occupation: %s | Target Category: %s | Description: %s",
                s.getId(),
                title,
                s.getLevel() != null ? s.getLevel() : "N/A",
                s.getCategory() != null ? s.getCategory() : "N/A",
                s.getBenefitAmount() != null ? s.getBenefitAmount() : "N/A",
                s.getRequiresBpl() != null ? s.getRequiresBpl() : "N/A",
                s.getMaxIncome() != null ? "₹" + s.getMaxIncome() : "N/A",
                s.getMinAge() != null ? s.getMinAge() : "Any",
                s.getMaxAge() != null ? s.getMaxAge() : "Any",
                s.getGender() != null ? s.getGender() : "Any",
                s.getOccupation() != null ? s.getOccupation() : "Any",
                s.getTargetCategory() != null ? s.getTargetCategory() : "Any",
                s.getDescription() != null ? s.getDescription() : "N/A"
        );
    }

    private String formatProject(Project p) {
        return String.format(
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
        );
    }
}