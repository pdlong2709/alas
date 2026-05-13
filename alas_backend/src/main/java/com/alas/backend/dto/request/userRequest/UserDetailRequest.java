package com.alas.backend.dto.request.userRequest;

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
public class UserDetailRequest {
    private Long id;
    private String email;
    private String phone;
    private String fullName;
    private LocalDate dob;
    private UserRole role;
    private UserStatus status;
    private LocalDateTime createdAt;
}
