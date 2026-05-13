package com.alas.backend.dto.request.userRequest;

import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class FilterUserRequest {
    private String email;
    private String fullName;
    private UserRole userRole;
    private String phone;
    private UserStatus status;

    // trường hợp filter Expert sẽ có thêm các field sau
    private String barAssociationNumber;
    private String specialization;

    // pagination
    private int page;
    private int size;
}
