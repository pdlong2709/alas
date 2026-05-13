package com.alas.backend.dto.request.userRequest;

import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAllUserByRoleAndStatusRequest {
    private Long userId;
    private UserRole userRole;
    private UserStatus userStatus;
}
