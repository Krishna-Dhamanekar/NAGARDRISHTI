package com.nagardrishti.controller;

import com.nagardrishti.entity.Project;
import com.nagardrishti.service.ProjectInsightService;
import com.nagardrishti.service.ProjectService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    private final ProjectService projectService;
    private final ProjectInsightService projectInsightService;

    public ProjectController(ProjectService projectService, ProjectInsightService projectInsightService) {
        this.projectService = projectService;
        this.projectInsightService = projectInsightService;
    }

    @GetMapping
    public ResponseEntity<List<Project>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@RequestBody Project project) {
        Project created = projectService.createProject(project);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/myarea/{userId}")
    public ResponseEntity<List<Project>> getMyAreaProjects(@PathVariable String userId) {
        return ResponseEntity.ok(projectService.getMyAreaProjects(userId));
    }

    @GetMapping("/locality")
    public ResponseEntity<List<Project>> getByLocality(
            @RequestParam(required = false, defaultValue = "") String pincode,
            @RequestParam(required = false, defaultValue = "") String zone) {
        return ResponseEntity.ok(projectService.searchByLocality(pincode, zone));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getProjectStats(
            @RequestParam(required = false) String pincode,
            @RequestParam(required = false) String zone) {
        List<Project> targetProjects = (pincode != null || zone != null)
                ? projectService.searchByLocality(pincode != null ? pincode : "", zone != null ? zone : "")
                : projectService.getAllProjects();
        return ResponseEntity.ok(projectService.getProjectStats(targetProjects));
    }

    @GetMapping("/{id}/insights")
    public ResponseEntity<?> getProjectInsights(@PathVariable String id) {
        List<String> insights = projectInsightService.generateInsightsForProject(id);
        return ResponseEntity.ok(Map.of(
                "projectId", id,
                "insights", insights
        ));
    }
}