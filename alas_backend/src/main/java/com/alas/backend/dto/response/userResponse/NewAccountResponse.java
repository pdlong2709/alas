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
public class NewAccountResponse {
    private Long id;
    private String email;
    private String password;
    private String avatar;
    private String phone;
    private String fullName;
    private LocalDate dob;
    private AuthProvider authProvider;
    private UserRole role;
    private UserStatus status;
    private LocalDateTime createdAt;
}
