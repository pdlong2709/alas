package com.alas.backend.repository;

import com.alas.backend.model.RefreshToken;
import com.alas.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByRefreshToken(String refreshToken);

    void deleteAllByFamilyId(UUID familyId);

    void deleteByUser(User user);

    void deleteAllByUsedIsTrueAndExpiryDateBefore(LocalDateTime date);

    void deleteRefreshTokenByRefreshToken(String refreshToken);
}
