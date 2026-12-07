package com.nagardrishti.controller;

import com.nagardrishti.entity.Notification;
import com.nagardrishti.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity getUserNotifications(@PathVariable String userId) {
        List<Notification> items = notificationService.getUserNotifications(userId);
        long unreadCount = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(Map.of(
                "notifications", items,
                "unreadCount", unreadCount
        ));
    }

    @PutMapping("/{notificationId}/read")
    public ResponseEntity markAsRead(
            @PathVariable Long notificationId,
            @RequestParam String userId) {
        boolean updated = notificationService.markAsRead(notificationId, userId);
        long unreadCount = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(Map.of(
                "updated", updated,
                "unreadCount", unreadCount
        ));
    }

    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity markAllAsRead(@PathVariable String userId) {
        int updatedCount = notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(Map.of(
                "updatedCount", updatedCount,
                "unreadCount", 0L
        ));
    }
}