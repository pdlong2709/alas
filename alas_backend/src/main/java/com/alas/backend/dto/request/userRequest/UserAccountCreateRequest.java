package com.alas.backend.dto.request.userRequest;

import com.alas.backend.common.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserAccountCreateRequest {
    private String email;
    private String fullName;
    private String phone;
    private UserRole accountType;
}
