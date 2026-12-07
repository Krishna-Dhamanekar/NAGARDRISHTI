package com.nagardrishti.repository;

import com.nagardrishti.entity.Scheme;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SchemeRepository extends JpaRepository<Scheme, String> {

    @Query("""
            SELECT DISTINCT s FROM Scheme s
            LEFT JOIN s.category c
            WHERE LOWER(COALESCE(s.name, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.shortTitle, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.level, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.benefitAmount, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.description, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.occupation, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.targetCategory, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(s.eligibilityNotes, '')) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(c, '')) LIKE LOWER(CONCAT('%', :query, '%'))
            """)
    List<Scheme> searchSchemes(@Param("query") String query);

    @Query("SELECT DISTINCT s FROM Scheme s WHERE :category MEMBER OF s.category")
    List<Scheme> findByCategory(@Param("category") String category);
}