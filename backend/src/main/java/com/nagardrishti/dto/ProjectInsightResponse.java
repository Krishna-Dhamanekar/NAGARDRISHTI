package com.nagardrishti.dto;

public record ProjectInsightResponse(
        String projectId,
        String projectName,
        ProjectMetrics metrics,
        String insight
) {
    public record ProjectMetrics(
            Double budgetAllocated,
            Double awardedValue,
            Double budgetUtilizationPercentage,
            Double budgetDifference,
            Integer physicalCompletionPercentage,
            String projectStatus
    ) {}
}