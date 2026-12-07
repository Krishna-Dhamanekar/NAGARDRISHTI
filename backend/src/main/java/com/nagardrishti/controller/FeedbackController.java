package com.nagardrishti.controller;

import com.nagardrishti.dto.FeedbackRequest;
import com.nagardrishti.entity.Feedback;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.FeedbackRepository;
import com.nagardrishti.repository.UserRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/feedback")
@CrossOrigin(origins = "http://localhost:5173")
public class FeedbackController {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private final Path uploadDir = Paths.get("uploads", "feedback").toAbsolutePath().normalize();
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    public FeedbackController(FeedbackRepository feedbackRepository, UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFeedbackImages(@RequestParam("files") MultipartFile[] files) {
        if (files == null || files.length == 0) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please select at least one image."));
        }

        List<String> savedUrls = new ArrayList<>();

        try {
            Files.createDirectories(uploadDir);

            for (MultipartFile file : files) {
                if (file == null || file.isEmpty()) {
                    continue;
                }

                String contentType = file.getContentType();
                if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
                    return ResponseEntity.badRequest()
                            .body(Map.of("message", "Only JPEG, PNG, and WebP images are allowed."));
                }

                if (file.getSize() > MAX_FILE_SIZE_BYTES) {
                    return ResponseEntity.badRequest()
                            .body(Map.of("message", "Each image must be 5 MB or smaller."));
                }

                String originalName = StringUtils.cleanPath(
                        file.getOriginalFilename() != null ? file.getOriginalFilename() : "image"
                ).replaceAll("[^a-zA-Z0-9._-]", "_");

                String storedFilename = UUID.randomUUID() + "-" + originalName;
                Path targetPath = uploadDir.resolve(storedFilename).normalize();

                if (!targetPath.startsWith(uploadDir)) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("message", "Invalid file path."));
                }

                Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
                savedUrls.add("/api/feedback/images/" + storedFilename);
            }

            if (savedUrls.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "No valid image files were uploaded."));
            }

            return ResponseEntity.ok(Map.of("urls", savedUrls));
        } catch (IOException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to store uploaded image: " + ex.getMessage()));
        }
    }

    @GetMapping("/images/{filename:.+}")
    public ResponseEntity<Resource> getFeedbackImage(@PathVariable String filename) {
        try {
            Path filePath = uploadDir.resolve(filename).normalize();
            if (!filePath.startsWith(uploadDir) || !Files.exists(filePath) || !Files.isReadable(filePath)) {
                return ResponseEntity.notFound().build();
            }

            Resource resource = new UrlResource(filePath.toUri());
            String detectedType = Files.probeContentType(filePath);
            MediaType mediaType = (detectedType != null)
                    ? MediaType.parseMediaType(detectedType)
                    : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .body(resource);
        } catch (MalformedURLException ex) {
            return ResponseEntity.badRequest().build();
        } catch (IOException ex) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping
    public ResponseEntity<Feedback> submitFeedback(@RequestBody FeedbackRequest request) {
        String userName = "Anonymous Citizen";
        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId()).orElse(null);
            if (user != null && user.getFullName() != null) {
                userName = user.getFullName();
            }
        }

        Feedback feedback = Feedback.builder()
                .userId(request.getUserId())
                .userName(userName)
                .type(request.getType())
                .relatedId(request.getRelatedId())
                .relatedName(request.getRelatedName())
                .description(request.getDescription())
                .complaintCategory(request.getComplaintCategory())
                .schemeReceived(request.getSchemeReceived())
                .amountReceived(request.getAmountReceived())
                .imageUrls(request.getImageUrls())
                .status("PENDING")
                .upvoteCount(0)
                .build();

        return ResponseEntity.ok(feedbackRepository.save(feedback));
    }

    @GetMapping("/related/{relatedId}")
    public ResponseEntity<List<Feedback>> getByRelatedId(@PathVariable String relatedId) {
        return ResponseEntity.ok(feedbackRepository.findByRelatedId(relatedId));
    }

    @GetMapping("/summary/{relatedId}")
    public ResponseEntity getSummary(@PathVariable String relatedId) {
        List<Feedback> list = feedbackRepository.findByRelatedId(relatedId);
        long total = list.size();
        long receivedCount = list.stream().filter(f -> Boolean.TRUE.equals(f.getSchemeReceived())).count();
        double totalAmount = list.stream().mapToDouble(f -> f.getAmountReceived() != null ? f.getAmountReceived() : 0.0).sum();

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalResponses", total);
        summary.put("receivedCount", receivedCount);
        summary.put("totalAmountReported", totalAmount);
        return ResponseEntity.ok(summary);
    }

    @PutMapping("/{id}/upvote")
    public ResponseEntity<Feedback> upvote(@PathVariable String id) {
        return feedbackRepository.findById(id).map(fb -> {
            fb.setUpvoteCount(fb.getUpvoteCount() + 1);
            return ResponseEntity.ok(feedbackRepository.save(fb));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<Feedback>> getAllForAdmin() {
        return ResponseEntity.ok(feedbackRepository.findAll());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Feedback> updateStatus(@PathVariable String id, @RequestParam String status) {
        return feedbackRepository.findById(id).map(fb -> {
            fb.setStatus(status);
            return ResponseEntity.ok(feedbackRepository.save(fb));
        }).orElse(ResponseEntity.notFound().build());
    }
}