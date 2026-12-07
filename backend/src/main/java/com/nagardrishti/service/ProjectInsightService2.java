package com.nagardrishti.service;

import com.nagardrishti.dto.ProjectInsightResponse;
import com.nagardrishti.entity.Project;
import com.nagardrishti.repository.ProjectRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProjectInsightService2 {

    private final ProjectRepository projectRepository;
    private final ChatClient.Builder chatClientBuilder;

    private ChatClient chatClient;

    private ChatClient getChatClient() {
        if (chatClient == null) {
            chatClient = chatClientBuilder.build();
        }
        return chatClient;
    }

    public ProjectInsightResponse generateInsight(String projectId) {

        // 1. Retrieve project from PostgreSQL
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new RuntimeException("Project not found: " + projectId));

        // 2. Retrieve project values
        Double allocatedValue = project.getBudgetAllocated();
        Double awardedValue = project.getAwardedValue();

        double allocated = allocatedValue != null ? allocatedValue : 0.0;
        double awarded = awardedValue != null ? awardedValue : 0.0;

        int completion = project.getCompletionPercentage() != null
                ? project.getCompletionPercentage() : 0;

        // 3. Calculate contract award ratio
        Double contractAwardRatio =
                allocated > 0 && allocatedValue != null && awardedValue != null
                        ? (awarded / allocated) * 100
                        : null;

        // 4. Calculate allocation difference
        Double allocationDifference =
                allocatedValue != null && awardedValue != null
                        ? allocated - awarded
                        : null;

        // 5. Create structured metrics
        ProjectInsightResponse.ProjectMetrics metrics =
                new ProjectInsightResponse.ProjectMetrics(
                        allocated,
                        awarded,
                        contractAwardRatio,
                        allocationDifference,
                        completion,
                        project.getStatus()
                );

        // 6. Prepare verified project context
        String projectContext = """
                Project Name: %s
                Project ID: %s
                Category: %s
                Location: %s
                Status: %s

                Allocated Budget: %s
                Awarded Contract Value: %s
                Contract Award Ratio: %s
                Allocation Difference: %s

                Physical Completion: %d%%

                Important Financial Definitions:
                - Contract Award Ratio = (Awarded Contract Value / Allocated Budget) * 100.
                - This ratio represents the proportion of the allocated budget
                  covered by the awarded contract.
                - It does NOT represent actual budget utilisation.
                - Actual expenditure data is unavailable in this database.
                - Allocation difference is not automatically a saving.
                - Do not infer financial savings, spending, or fund utilisation.
                """.formatted(
                project.getName(),
                project.getId(),
                project.getCategory(),
                project.getLocation(),
                project.getStatus(),
                allocatedValue != null
                        ? String.format("₹%.2f", allocated)
                        : "Not available",
                awardedValue != null
                        ? String.format("₹%.2f", awarded)
                        : "Not available",
                contractAwardRatio != null
                        ? String.format("%.2f%%", contractAwardRatio)
                        : "Not available",
                allocationDifference != null
                        ? String.format("₹%.2f", allocationDifference)
                        : "Not available",
                completion
        );

        // 7. Generate AI insight using Gemini
        String insight = getChatClient()
                .prompt()
                .system("""
                        You are NagarDrishti AI Project Insight Generator.

                        Your responsibility is to explain government
                        infrastructure project records to citizens.

                        Rules:
                        1. Use only the supplied project information.
                        2. Explain financial and physical progress clearly.
                        3. Call the financial percentage Contract Award Ratio,
                           never Budget Utilisation Ratio.
                        4. Never describe awarded contract value as actual expenditure.
                        5. Never describe allocation difference as confirmed savings.
                        6. Never invent missing financial or project information.
                        7. Never accuse anyone of corruption or fraud.
                        8. Highlight observations neutrally.
                        9. Suggest practical questions citizens can ask authorities.
                        10. Use simple, professional English.
                        11. Clearly state when actual expenditure is unavailable.
                        12. Do not calculate or estimate actual expenditure.
                        """)
                .user(projectContext)
                .call()
                .content();

        // 8. Return structured response
        return new ProjectInsightResponse(
                project.getId(),
                project.getName(),
                metrics,
                insight != null
                        ? insight
                        : "AI insight could not be generated."
        );
    }
}