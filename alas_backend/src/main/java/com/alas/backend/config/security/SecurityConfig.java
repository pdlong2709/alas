package com.alas.backend.config.security;

import com.alas.backend.config.cors.CorsProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CorsProperties corsProperties;
    private final AuthenticationEntryPoint authenticationEntryPoint;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(authenticationEntryPoint)
                )
                .authorizeHttpRequests(auth -> auth

                // PUBLIC
                .requestMatchers("/ping",
                        "/alas/auth/**",
                        "/alas/privacyPolicy/**",
                        "/alas/termsOfService/**",
                        "/alas/legalDocument/**",
                        "/alas/precedents",
                        "/alas/precedents/valid",
                        "/alas/legalScenarios/getAllLegalScenarios",
                        "/alas/legalScenarios/getAllCategories",
                        "/alas/legalScenarios/getAllScenarioReference",
                        "/alas/references/getAllRelationships",
                        "/alas/references/getUnitRelationships",
                        "/alas/legalScenarios/filterScenarios",
                        "/alas/legalScenarios/getDetailScenario",
                        "/alas/legalChapters/getAllChaptersByDocument",
                        "/alas/legalSections/getAllSectionsByChapter",
                        "/alas/legalArticles/getAllArticlesBySection",
                        "/alas/legalClauses/getAllClausesByArticle",
                        "/alas/legalArticles/getAllArticlesByDocument",
                        "/alas/precedents/detail",
                        "/alas/suggestedQuestionCategories/**",
                        "/alas/suggestedQuestions/**",
                        "/alas/precedents/filterPrecedent",
                        "/alas/expertReview/create")
                        .permitAll()

                // ADMIN
                .requestMatchers("/alas/admin/**").hasRole("ADMIN")

                // EXPERT
                .requestMatchers(
                        "/alas/expert/**",
                        "/alas/legalScenarios/getAllScenariosByUser",
                        "/alas/legalScenarios/createScenario",
                        "/alas/legalScenarios/editScenario",
                        "/alas/legalScenarios/submitScenario",
                        "/alas/legalDocument/filter",
                        "/alas/legalScenarios/deleteScenario",
                        "/alas/legalScenarios/countScenarioByStatus",
                        "/alas/legalScenarios/createScenarioLegalReference",
                        "/alas/legalScenarios/assignScenarioToAI",
                        "/alas/legalScenarios/unAssignScenarioToAI",
                        "/alas/expertReview/getAllByExpert",
                        "/alas/expertReview/statisticByExpert",
                        "/alas/expertReview/filter",
                        "/alas/legalScenarios/editListReferenceScenario",
                        "/alas/legalScenarios/editItemReferenceScenario",
                        "/alas/expertReview/getDetailExpertReview",
                        "/alas/expertReview/updateExpertReview")
                        .hasRole("EXPERT")

                // USER
                .requestMatchers(
                        "/alas/querySessions/createNewQuerySession",
                        "/alas/querySessions/getAllQuerySessionsByUser",
                        "/alas/queryMessages/getAllMessagesBySession",
                        "/alas/querySessions/deleteSession",
                        "/alas/querySessions/renameSession",
                        "/alas/ai/ai-consulting",
                        "/alas/aiAnswerFeedbacks/createNewAiAnswerFeedback",
                        "/alas/querySessions/searchQuerySession",
                        "/alas/ai/re-generate",
                        "/alas/users/getAllUsersByRoleAndStatus",
                        "/alas/users/getRandomExpert",
                        "/alas/aiAnswers/getAiAnswerByMessageId")
                .hasRole("USER")

                // USER + EXPERT + ADMIN
                .requestMatchers(
                        "/alas/users/*",
                        "/alas/notifications/getAllNotificationsByUser",
                        "/alas/notifications/getTop5NewestNotificationsByUser",
                        "/alas/notifications/countNotificationByUser",
                        "/alas/notifications/detail",
                        "/alas/notifications/filterNotification",
                        "/alas/notifications/markAsReadNotification",
                        "/alas/aiAnswerCitations/getAllAiAnswerCitationByAnswer",
                        "/alas/references/createRelation",
                        "/alas/references/updateRelation",
                        "/alas/references/deleteRelation",
                        "/alas/references/getSubRelationships",
                        "/alas/references/createSubRelationship",
                        "/alas/references/updateSubRelationship")
                        .hasAnyRole("USER", "EXPERT", "ADMIN")

                .anyRequest().authenticated()).addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(corsProperties.getAllowedOrigins());
        config.setAllowedMethods(corsProperties.getAllowedMethods());
        config.setAllowedHeaders(corsProperties.getAllowedHeaders());
        config.setAllowCredentials(corsProperties.getAllowCredentials());
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}