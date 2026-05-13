package com.alas.backend.config.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtProvider jwtProvider;

    public JwtAuthenticationFilter(JwtProvider jwtProvider) {
        this.jwtProvider = jwtProvider;
    }

    @Override
    public boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();

        return path.startsWith("/alas/auth/")
                || path.startsWith("/alas/privacyPolicy/")
                || path.startsWith("/alas/termsOfService/")
                || path.startsWith("/alas/legalDocument/")
                || path.startsWith("/alas/precedents/")
                || path.startsWith("/alas/precedents/valid")
                || path.equals("/alas/legalScenarios/getAllLegalScenarios")
                || path.equals("/alas/references/getAllRelationships")
                || path.equals("/alas/references/getUnitRelationships")
                || path.equals("/alas/legalScenarios/getAllCategories")
                || path.equals("/alas/legalScenarios/getAllScenarioReference")
                || path.equals("/alas/legalScenarios/filterScenarios")
                || path.equals("/alas/legalScenarios/getDetailScenario")
                || path.equals("/alas/legalDocument/filter")
                || path.equals("/alas/ai/guest-consulting")
                || path.equals("/alas/legalChapters/getAllChaptersByDocument")
                || path.equals("/alas/legalSections/getAllSectionsByChapter")
                || path.equals("/alas/legalArticles/getAllArticlesBySection")
                || path.equals("/alas/legalClauses/getAllClausesByArticle")
                || path.equals("/alas/legalArticles/getAllArticlesByDocument")
                || path.equals("/alas/precedents/detail")
                || path.equals("/alas/precedents/filterPrecedent");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);

            try {
                Claims claims = Jwts.parser()
                        .setSigningKey(jwtProvider.getSecretKey())
                        .parseClaimsJws(token)
                        .getBody();

                String userId = claims.getSubject();
                String role = claims.get("role", String.class);

                var authority = new SimpleGrantedAuthority("ROLE_" + role);

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userId,
                                null,
                                List.of(authority)
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request)
                );

                SecurityContextHolder.getContext().setAuthentication(authentication);

            } catch (Exception e) {
                SecurityContextHolder.clearContext();

                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json");
                response.getWriter().write("""
                            {
                              "status": 401,
                              "message": "Unauthorized"
                            }
                        """);
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}

