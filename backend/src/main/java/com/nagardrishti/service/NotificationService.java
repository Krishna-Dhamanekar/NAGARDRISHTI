package com.nagardrishti.service;

import com.nagardrishti.entity.Notification;
import com.nagardrishti.entity.Project;
import com.nagardrishti.entity.Scheme;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.NotificationRepository;
import com.nagardrishti.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

@Service
public class NotificationService {

    private static final int BATCH_SIZE = 200;

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void notifyUsersForNewProject(Project project) {
        if (project == null) {
            return;
        }

        List<User> users = safeGetAllUsers();
        if (users.isEmpty()) {
            return;
        }

        String projectName = hasText(project.getName())
                ? project.getName().trim()
                : "New Infrastructure Project";
        String areaLabel = buildProjectAreaLabel(project);
        String refId = toIdString(project.getId());

        List<Notification> toSave = new ArrayList<>();
        for (User user : users) {
            String userId = normalizeId(user != null ? user.getId() : null);
            if (userId == null || !isProjectInUserArea(project, user)) {
                continue;
            }
            toSave.add(buildProjectNotification(userId, projectName, areaLabel, refId));
        }

        saveInBatches(toSave);
    }

    @Transactional
    public void notifyUsersForNewScheme(Scheme scheme) {
        if (scheme == null) {
            return;
        }

        List<User> users = safeGetAllUsers();
        if (users.isEmpty()) {
            return;
        }

        String schemeName = resolveSchemeName(scheme);
        String refId = toIdString(scheme.getId());

        List<Notification> toSave = new ArrayList<>();
        for (User user : users) {
            String userId = normalizeId(user != null ? user.getId() : null);
            if (userId == null || !isUserEligibleForScheme(scheme, user)) {
                continue;
            }
            toSave.add(buildSchemeNotification(userId, schemeName, refId));
        }

        saveInBatches(toSave);
    }

    public List<Notification> getUserNotifications(String userId) {
        String normalizedUserId = normalizeId(userId);
        if (normalizedUserId == null) {
            return Collections.emptyList();
        }
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(normalizedUserId);
    }

    public long getUnreadCount(String userId) {
        String normalizedUserId = normalizeId(userId);
        if (normalizedUserId == null) {
            return 0L;
        }
        return notificationRepository.countByUserIdAndReadFalse(normalizedUserId);
    }

    public boolean markAsRead(Long notificationId, String userId) {
        String normalizedUserId = normalizeId(userId);
        if (notificationId == null || normalizedUserId == null) {
            return false;
        }
        return notificationRepository.markAsRead(notificationId, normalizedUserId) > 0;
    }

    public int markAllAsRead(String userId) {
        String normalizedUserId = normalizeId(userId);
        if (normalizedUserId == null) {
            return 0;
        }
        return notificationRepository.markAllAsRead(normalizedUserId);
    }

    // --- Notification Builders ---

    private Notification buildProjectNotification(
            String userId,
            String projectName,
            String areaLabel,
            String refId) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(Notification.Type.PROJECT_SANCTIONED);
        notification.setReferenceId(refId);
        notification.setReferenceName(projectName);
        notification.setRead(false);

        notification.setTitleEn("New Project Sanctioned in Your Area");
        notification.setTitleKn("ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ಹೊಸ ಕಾಮಗಾರಿ ಮಂಜೂರಾಗಿದೆ");

        notification.setMessageEn(String.format(
                "A new project \"%s\" has been sanctioned in your area (%s).",
                projectName,
                areaLabel
        ));
        notification.setMessageKn(String.format(
                "ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ (%s) \"%s\" ಎಂಬ ಹೊಸ ಕಾಮಗಾರಿ ಮಂಜೂರಾಗಿದೆ.",
                areaLabel,
                projectName
        ));
        return notification;
    }

    private Notification buildSchemeNotification(
            String userId,
            String schemeName,
            String refId) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(Notification.Type.SCHEME_ELIGIBLE);
        notification.setReferenceId(refId);
        notification.setReferenceName(schemeName);
        notification.setRead(false);

        notification.setTitleEn("You Are Eligible for a New Scheme");
        notification.setTitleKn("ಹೊಸ ಯೋಜನೆಗೆ ನೀವು ಅರ್ಹರಾಗಿದ್ದೀರಿ");

        notification.setMessageEn(String.format(
                "You are eligible for the newly added welfare scheme \"%s\". Check details and apply.",
                schemeName
        ));
        notification.setMessageKn(String.format(
                "ಹೊಸದಾಗಿ ಸೇರಿಸಲಾದ \"%s\" ಕಲ್ಯಾಣ ಯೋಜನೆಗೆ ನೀವು ಅರ್ಹರಾಗಿದ್ದೀರಿ. ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
                schemeName
        ));
        return notification;
    }

    // --- Area Matching Helpers for Projects ---

    private boolean isProjectInUserArea(Project project, User user) {
        String userPin = normalize(user.getPincode());
        String projPin = normalize(project.getPincode());
        if (!userPin.isEmpty() && userPin.equals(projPin)) {
            return true;
        }

        String userZone = normalize(user.getZone());
        if (userZone.isEmpty()) {
            return false;
        }

        String projZone = normalize(project.getZone());
        if (!projZone.isEmpty() && (projZone.contains(userZone) || userZone.contains(projZone))) {
            return true;
        }

        String projLocation = normalize(project.getLocation());
        return !projLocation.isEmpty() && (projLocation.contains(userZone) || userZone.contains(projLocation));
    }

    private String buildProjectAreaLabel(Project project) {
        List<String> parts = new ArrayList<>();
        if (hasText(project.getLocation())) {
            parts.add(project.getLocation().trim());
        }
        if (hasText(project.getZone())) {
            parts.add(project.getZone().trim());
        }
        if (hasText(project.getPincode())) {
            parts.add("PIN " + project.getPincode().trim());
        }
        return parts.isEmpty() ? "Bengaluru" : String.join(", ", parts);
    }

    // --- Eligibility Helpers for Schemes ---

    private boolean isUserEligibleForScheme(Scheme scheme, User user) {
        if (Boolean.TRUE.equals(scheme.getRequiresBpl()) && !Boolean.TRUE.equals(user.getBpl())) {
            return false;
        }

        Double maxIncome = scheme.getMaxIncome();
        Double userIncome = user.getAnnualIncome();
        if (maxIncome != null && userIncome != null && userIncome > maxIncome) {
            return false;
        }

        Integer userAge = user.getAge();
        if (userAge != null) {
            Integer minAge = scheme.getMinAge();
            Integer maxAge = scheme.getMaxAge();
            if (minAge != null && userAge < minAge) {
                return false;
            }
            if (maxAge != null && userAge > maxAge) {
                return false;
            }
        }

        if (isFieldRestricted(scheme.getGender(), user.getGender())) {
            return false;
        }

        if (isFieldRestricted(scheme.getOccupation(), user.getOccupation())) {
            return false;
        }

        return !isCategoryRestricted(scheme.getTargetCategory(), user.getCategory());
    }

    private boolean isFieldRestricted(String requiredValue, String userValue) {
        String req = normalize(requiredValue);
        if (req.isEmpty() || "all".equals(req) || "any".equals(req)) {
            return false;
        }
        String usr = normalize(userValue);
        return usr.isEmpty() || (!req.equals(usr) && !req.contains(usr) && !usr.contains(req));
    }

    private boolean isCategoryRestricted(String targetCategory, String userCategory) {
        String req = normalize(targetCategory);
        if (req.isEmpty() || "all".equals(req) || "any".equals(req) || "general".equals(req)) {
            return false;
        }
        String usr = normalize(userCategory);
        return usr.isEmpty() || (!req.equals(usr) && !req.contains(usr) && !usr.contains(req));
    }

    // --- General Helpers ---

    private List<User> safeGetAllUsers() {
        try {
            return userRepository.findAll();
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }

    private void saveInBatches(List<Notification> notifications) {
        if (notifications.isEmpty()) {
            return;
        }
        for (int i = 0; i < notifications.size(); i += BATCH_SIZE) {
            int end = Math.min(i + BATCH_SIZE, notifications.size());
            notificationRepository.saveAll(notifications.subList(i, end));
        }
    }

    private String normalizeId(Object rawId) {
        if (rawId == null) {
            return null;
        }
        String str = rawId.toString().trim();
        return str.isEmpty() ? null : str;
    }

    private String toIdString(Object id) {
        return id == null ? null : id.toString();
    }

    private String resolveSchemeName(Scheme scheme) {
        if (hasText(scheme.getName())) {
            return scheme.getName().trim();
        }
        if (hasText(scheme.getShortTitle())) {
            return scheme.getShortTitle().trim();
        }
        return "New Welfare Scheme";
    }

    private boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }

    private String normalize(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }
}