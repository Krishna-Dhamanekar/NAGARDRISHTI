package com.nagardrishti.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    public enum Type {
        PROJECT_SANCTIONED,
        SCHEME_ELIGIBLE
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Type type;

    @Column(name = "title_en", nullable = false)
    private String titleEn;

    @Column(name = "title_kn", nullable = false)
    private String titleKn;

    @Column(name = "message_en", nullable = false, length = 1000)
    private String messageEn;

    @Column(name = "message_kn", nullable = false, length = 1000)
    private String messageKn;

    @Column(name = "reference_id")
    private String referenceId;

    @Column(name = "reference_name")
    private String referenceName;

    @Column(name = "is_read", nullable = false)
    @Builder.Default
    private boolean read = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}