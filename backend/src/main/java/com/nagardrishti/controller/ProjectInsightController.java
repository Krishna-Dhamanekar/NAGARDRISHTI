package com.nagardrishti.controller;

import com.nagardrishti.dto.ProjectInsightResponse;
import com.nagardrishti.service.ProjectInsightService;

import com.nagardrishti.service.ProjectInsightService2;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectInsightController {

    private final ProjectInsightService2 projectInsightService;

    @PostMapping("/{projectId}/insight")
    public ResponseEntity<ProjectInsightResponse> generateInsight(
            @PathVariable String projectId) {

        ProjectInsightResponse response =
                projectInsightService.generateInsight(projectId);

        return ResponseEntity.ok(response);
    }
}