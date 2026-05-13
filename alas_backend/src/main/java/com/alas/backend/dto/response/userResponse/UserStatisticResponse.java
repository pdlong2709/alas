package com.alas.backend.dto.response.userResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserStatisticResponse {
    private Long totalAccounts;
    private Long totalUsers;
    private Long totalExperts;
    private Long totalAdmins;
    private Long activeAccounts;
    private Long inactiveAccounts;
    private Long loginAccountToday;
    private Long createdAccountToday;
}
