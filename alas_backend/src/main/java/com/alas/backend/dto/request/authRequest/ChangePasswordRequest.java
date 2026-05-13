package com.alas.backend.dto.request.authRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ChangePasswordRequest {
    private long id;
    private String oldPassword;
    private String newPassword;
    private String reNewPassword;
}
