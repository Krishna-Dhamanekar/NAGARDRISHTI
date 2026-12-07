package com.nagardrishti.service;

import com.nagardrishti.entity.Scheme;
import com.nagardrishti.entity.User;
import com.nagardrishti.repository.SchemeRepository;
import com.nagardrishti.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SchemeService {

    private static final Set<String> STOP_WORDS = Set.of(
            "a", "an", "and", "or", "the", "for", "to", "of", "in", "on", "with", "by"
    );

    private static final List<String> WOMEN_SCHEME_KEYWORDS = List.of(
            "gruha lakshmi", "gruhalakshmi", "shakti", "matru vandana", "janani suraksha",
            "widow pension", "sukanya samriddhi", "ujjwala", "mahila", "women", "woman", "female"
    );

    private static final List<String> FARMER_SCHEME_KEYWORDS = List.of(
            "pm-kisan", "pm kisan", "fasal bima", "kisan credit", "kisan maan dhan",
            "micro-irrigation", "drip/sprinkler", "cold storage", "matsya sampada",
            "livestock", "farmer", "farmers", "agriculture", "agricultural", "raitha"
    );

    private final SchemeRepository schemeRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public List<Scheme> getAllSchemes() {
        return schemeRepository.findAll();
    }

    public List<Scheme> searchSchemes(String query) {
        if (query == null || query.isBlank()) {
            return schemeRepository.findAll();
        }

        String normalizedQuery = normalize(query);
        List<String> tokens = tokenize(normalizedQuery);
        List<Scheme> candidates = schemeRepository.findAll();

        return candidates.stream()
                .map(scheme -> new ScoredScheme(scheme, scoreScheme(scheme, normalizedQuery, tokens)))
                .filter(scored -> scored.score() > 0)
                .sorted(Comparator.comparingInt(ScoredScheme::score).reversed()
                        .thenComparing(s -> safeTitle(s.scheme()), String.CASE_INSENSITIVE_ORDER))
                .map(ScoredScheme::scheme)
                .collect(Collectors.toList());
    }

    public Scheme getSchemeById(String id) {
        return schemeRepository.findById(id).orElse(null);
    }

    @Transactional
    public Scheme createScheme(Scheme scheme) {
        Scheme savedScheme = schemeRepository.save(scheme);
        notificationService.notifyUsersForNewScheme(savedScheme);
        return savedScheme;
    }

    public List<Scheme> getEligibleSchemes(String userId) {
        User user = userRepository.findById(userId).orElse(null);
        List<Scheme> allSchemes = schemeRepository.findAll();

        if (user == null) {
            return allSchemes;
        }

        return allSchemes.stream()
                .filter(scheme -> isEligible(scheme, user))
                .collect(Collectors.toList());
    }

    public boolean isEligible(Scheme scheme, User user) {
        if (scheme == null || user == null) {
            return false;
        }

        if (Boolean.TRUE.equals(scheme.getRequiresBpl()) && !Boolean.TRUE.equals(user.getBpl())) {
            return false;
        }

        if (scheme.getMaxIncome() != null) {
            if (user.getAnnualIncome() == null || user.getAnnualIncome() > scheme.getMaxIncome()) {
                return false;
            }
        }

        if (scheme.getMinAge() != null) {
            if (user.getAge() == null || user.getAge() < scheme.getMinAge()) {
                return false;
            }
        }

        if (scheme.getMaxAge() != null) {
            if (user.getAge() == null || user.getAge() > scheme.getMaxAge()) {
                return false;
            }
        }

        if (!matchesGender(scheme, user.getGender())) {
            return false;
        }

        if (!matchesOccupation(scheme, user.getOccupation())) {
            return false;
        }

        return matchesCategory(scheme.getTargetCategory(), user.getCategory());
    }

    private boolean matchesGender(Scheme scheme, String userGender) {
        String usr = normalizeGender(userGender);
        String req = normalizeGender(scheme.getGender());

        // Explicit gender requirement on scheme: ALL/ANY/blank means open to all genders
        if (!req.isEmpty() && !"all".equals(req) && !"any".equals(req)) {
            return !usr.isEmpty() && req.equals(usr);
        }

        // Guard against schemes that are clearly for women even if gender was left as "Any"
        String text = buildSchemeText(scheme);
        boolean isWomenOnlyText = containsAnyKeyword(text, WOMEN_SCHEME_KEYWORDS);
        if (isWomenOnlyText && !"female".equals(usr)) {
            return false;
        }

        return true;
    }

    private boolean matchesOccupation(Scheme scheme, String userOccupation) {
        String req = normalize(scheme.getOccupation());
        String usr = normalize(userOccupation);

        boolean hasExplicitOccupation = !req.isEmpty() && !"all".equals(req) && !"any".equals(req);
        if (hasExplicitOccupation) {
            if (usr.isEmpty()) {
                return false;
            }
            String[] allowedParts = req.split("[,/|]+");
            for (String part : allowedParts) {
                String token = part.trim();
                if (!token.isEmpty() && (usr.contains(token) || token.contains(usr))) {
                    return true;
                }
            }
            return false;
        }

        // When occupation is "Any"/blank, prevent student accounts from seeing farmer-specific schemes
        // and prevent farmer accounts from seeing student-only scholarships.
        String text = buildSchemeText(scheme);
        boolean userIsStudent = usr.contains("student");
        boolean userIsFarmer = usr.contains("farmer");

        if (userIsStudent && !userIsFarmer && !req.contains("student")) {
            if (containsAnyKeyword(text, FARMER_SCHEME_KEYWORDS)) {
                return false;
            }
        }

        if (userIsFarmer && !userIsStudent && !req.contains("farmer")) {
            if (text.contains("scholarship") || text.contains("post-matric") || text.contains("pre-matric")) {
                return false;
            }
        }

        return true;
    }

    private boolean matchesCategory(String targetCategory, String userCategory) {
        String req = normalize(targetCategory);
        if (req.isEmpty() || "all".equals(req) || "any".equals(req) || "general".equals(req)) {
            return true;
        }
        String usr = normalize(userCategory);
        if (usr.isEmpty()) {
            return false;
        }
        String[] allowedCategories = req.split("[,/|]+");
        for (String cat : allowedCategories) {
            String c = cat.trim();
            if (!c.isEmpty() && (usr.equalsIgnoreCase(c) || usr.contains(c) || c.contains(usr))) {
                return true;
            }
        }
        return false;
    }

    private String normalizeGender(String gender) {
        String g = normalize(gender);
        if (g.isEmpty()) return "";
        if (Set.of("m", "male", "man", "men", "boy").contains(g)) return "male";
        if (Set.of("f", "female", "woman", "women", "girl").contains(g)) return "female";
        if (Set.of("all", "any", "both").contains(g)) return "all";
        return g;
    }

    private String buildSchemeText(Scheme scheme) {
        String cats = scheme.getCategory() == null
                ? ""
                : String.join(" ", scheme.getCategory());
        return normalize(String.join(" ",
                nullToEmpty(scheme.getName()),
                nullToEmpty(scheme.getShortTitle()),
                nullToEmpty(scheme.getDescription()),
                nullToEmpty(scheme.getEligibilityNotes()),
                nullToEmpty(scheme.getOccupation()),
                cats
        ));
    }

    private boolean containsAnyKeyword(String text, List<String> keywords) {
        if (text.isEmpty()) {
            return false;
        }
        for (String kw : keywords) {
            if (text.contains(kw)) {
                return true;
            }
        }
        return false;
    }

    private int scoreScheme(Scheme scheme, String fullQuery, List<String> tokens) {
        String name = normalize(scheme.getName());
        String shortTitle = normalize(scheme.getShortTitle());
        String level = normalize(scheme.getLevel());
        String benefit = normalize(scheme.getBenefitAmount());
        String occupation = normalize(scheme.getOccupation());
        String targetCategory = normalize(scheme.getTargetCategory());
        String notes = normalize(scheme.getEligibilityNotes());
        String description = normalize(scheme.getDescription());
        String categories = scheme.getCategory() == null
                ? ""
                : scheme.getCategory().stream().map(this::normalize).collect(Collectors.joining(" "));

        int score = 0;

        if (!fullQuery.isEmpty()) {
            if (name.contains(fullQuery) || shortTitle.contains(fullQuery)) {
                score += 60;
            } else if (categories.contains(fullQuery) || occupation.contains(fullQuery) || targetCategory.contains(fullQuery)) {
                score += 40;
            } else if (benefit.contains(fullQuery) || notes.contains(fullQuery) || description.contains(fullQuery) || level.contains(fullQuery)) {
                score += 25;
            }
        }

        if (tokens.isEmpty()) {
            return score;
        }

        int matchedTokens = 0;
        for (String token : tokens) {
            boolean tokenMatched = false;
            if (name.contains(token) || shortTitle.contains(token)) {
                score += 20;
                tokenMatched = true;
            }
            if (categories.contains(token) || occupation.contains(token) || targetCategory.contains(token)) {
                score += 15;
                tokenMatched = true;
            }
            if (benefit.contains(token) || level.contains(token)) {
                score += 10;
                tokenMatched = true;
            }
            if (notes.contains(token) || description.contains(token)) {
                score += 8;
                tokenMatched = true;
            }
            if (tokenMatched) {
                matchedTokens++;
            }
        }

        int requiredMatches = tokens.size() == 1 ? 1 : (int) Math.ceil(tokens.size() / 2.0);
        return matchedTokens >= requiredMatches ? score : 0;
    }

    private List<String> tokenize(String text) {
        return Arrays.stream(text.split("[^\\p{L}\\p{N}]+"))
                .map(String::trim)
                .filter(t -> t.length() > 1 && !STOP_WORDS.contains(t))
                .distinct()
                .collect(Collectors.toList());
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private String safeTitle(Scheme scheme) {
        if (scheme.getName() != null && !scheme.getName().isBlank()) return scheme.getName();
        if (scheme.getShortTitle() != null && !scheme.getShortTitle().isBlank()) return scheme.getShortTitle();
        return scheme.getId() != null ? scheme.getId() : "";
    }

    private record ScoredScheme(Scheme scheme, int score) {}
}