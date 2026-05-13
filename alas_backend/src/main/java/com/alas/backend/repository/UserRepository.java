package com.alas.backend.repository;

import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import com.alas.backend.model.User;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    @Query("SELECT u FROM User u WHERE u.email = :email OR u.phone = :phone")
    User findByEmailOrPhone(@NotBlank @Param("email") String email, @NotBlank @Param("phone") String phone);

    Optional<User> findById(Long id);

    boolean existsByEmail(String email);

    Optional<User> findByEmail(String email);

    List<User> findAllByRoleAndStatus(UserRole role, UserStatus status);

    @Query("""
        SELECT u
        FROM User u
        JOIN u.profile p
        WHERE u.role = 'EXPERT'
        AND u.status = 'ACTIVE'
        AND p.status = true
        AND p.specialization = :specialization
        AND p.barAssociationNumber IS NOT NULL
        AND u.lastLoginAt > :lastLogin
    """)
    List<User> findAvailableExperts(String specialization, LocalDateTime lastLogin);

    // COALESCE trả về giá trị đầu tiên không null trong danh sách các đối số, nếu tất cả đều null thì trả về null
    // COALESCE(u.email, '') tránh data null sẽ trả về rỗng
    @Query(value = """
            SELECT u
            FROM User u
            LEFT JOIN FETCH u.profile p
            WHERE (:userRole IS NULL OR u.role = :userRole)
              AND (:status IS NULL OR u.status = :status)
              AND (:specialization IS NULL OR p.specialization LIKE %:specialization%)
              AND (:fullName IS NULL
                    OR :fullName =''
                    OR LOWER(CONCAT(COALESCE(u.email, ''), ' ',
                                    COALESCE(u.fullName, ''), ' ',
                                    COALESCE(u.phone, ''), ' ',
                                    COALESCE(p.barAssociationNumber, '')))
                    LIKE LOWER(CONCAT('%', :fullName, '%'))
                    )
            """,
    countQuery = """
            SELECT COUNT(u)
            FROM User u
            LEFT JOIN u.profile p
            WHERE (:userRole IS NULL OR u.role = :userRole)
              AND (:status IS NULL OR u.status = :status)
              AND (:specialization IS NULL OR p.specialization LIKE %:specialization%)
              AND (:fullName IS NULL
                    OR :fullName =''
                    OR LOWER(CONCAT(COALESCE(u.email, ''), ' ',
                                    COALESCE(u.fullName, ''), ' ',
                                    COALESCE(u.phone, ''), ' ',
                                    COALESCE(p.barAssociationNumber, '')))
                    LIKE LOWER(CONCAT('%', :fullName, '%'))
                    )
            """)
    Page<User> filterUsers(
            @Param("email") String email,
            @Param("fullName") String fullName,
            @Param("userRole") UserRole userRole,
            @Param("phone") String phone,
            @Param("status") UserStatus status,

            // trường hợp filter Expert sẽ có thêm các field sau
            @Param("barAssociationNumber") String barAssociationNumber,
            @Param("specialization") String specialization,

            // loại admin đang filter ra khỏi danh sách
            @Param("adminId") Long adminId,

            Pageable pageable
    );

//    @Query("""
//            SELECT new com.alas.backend.dto.response.userResponse.UserStatisticResponse(
//                        COUNT(u),
//                        SUM(CASE WHEN u.role = "USER" THEN 1L ELSE 0L END),
//                        SUM(CASE WHEN u.role = "EXPERT" THEN 1L ELSE 0L END),
//                        SUM(CASE WHEN u.role = "ADMIN" THEN 1L ELSE 0L END),
//                        SUM(CASE WHEN u.status = "ACTIVE" THEN 1L ELSE 0L END),
//                        SUM(CASE WHEN u.status = "INACTIVE" THEN 1L ELSE 0L END)
//                        )
//            FROM User u
//            """)
//    UserStatisticResponse getUserStatistics();

    @Query("""
            SELECT
                         COUNT(u),
                         SUM(CASE WHEN u.role = 'USER' THEN 1 ELSE 0 END),
                         SUM(CASE WHEN u.role = 'EXPERT' THEN 1 ELSE 0 END),
                         SUM(CASE WHEN u.role = 'ADMIN' THEN 1 ELSE 0 END),
                         SUM(CASE WHEN u.status = 'ACTIVE' THEN 1 ELSE 0 END),
                         SUM(CASE WHEN u.status = 'INACTIVE' THEN 1 ELSE 0 END)
                     FROM User u
            """)
    Object getUserStatistics();

    Long countByLastLoginAtBetween(LocalDateTime start, LocalDateTime end);

    Long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    User findFirstByRole(UserRole role);
}
