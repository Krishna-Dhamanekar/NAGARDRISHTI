package com.nagardrishti.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "schemes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Scheme {
    @Id
    private String id;

    private String name;
    private String shortTitle;
    private String level; // e.g., State, Central, BBMP

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "scheme_categories", joinColumns = @JoinColumn(name = "scheme_id"))
    @Column(name = "category")
    private List<String> category;

    private String benefitAmount;

    @Column(length = 2000)
    private String description;

    private Double maxIncome;
    private Boolean requiresBpl;
    private Integer minAge;
    private Integer maxAge;
    private String gender;
    private String occupation;
    private String targetCategory; // e.g., SC, ST, OBC, General, Any

    @Column(length = 1000)
    private String eligibilityNotes;

    @Column(length = 1000)
    private String requiredDocuments;

    private String applyUrl;
}