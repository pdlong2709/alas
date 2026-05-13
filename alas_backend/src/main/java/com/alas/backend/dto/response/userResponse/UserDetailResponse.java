package com.alas.backend.dto.response.userResponse;

import com.alas.backend.common.enums.AuthProvider;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserDetailResponse {
    private Long id;
    private String avatar;
    private String email;
    private String phone;
    private String fullName;
    private LocalDate dob;
    private AuthProvider authProvider;
    private UserRole role;
    private UserStatus status;
    private LocalDateTime createdAt;
    private String banReason;
    private String unbanReason;

    // nếu là expert hiển thị thêm vài thông tin
    private String profession;
    private String specialization;
}
