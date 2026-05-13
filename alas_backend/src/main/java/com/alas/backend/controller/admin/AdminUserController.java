package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.userRequest.FilterUserRequest;
import com.alas.backend.dto.request.userRequest.UserAccountCreateRequest;
import com.alas.backend.dto.request.userRequest.UserBanRequest;
import com.alas.backend.dto.request.userRequest.UserUnbanRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.userResponse.ExpertDetailResponse;
import com.alas.backend.dto.response.userResponse.NewAccountResponse;
import com.alas.backend.dto.response.userResponse.UserDetailResponse;
import com.alas.backend.dto.response.userResponse.UserStatisticResponse;
import com.alas.backend.service.core.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/admin/users")
@RequiredArgsConstructor
public class AdminUserController {
    private final UserService userService;

    @PostMapping("/ban")
    public ApiResponse<?> banUser(@RequestBody UserBanRequest userBanRequest, Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        userService.banUser(userBanRequest, adminId);
        return ApiResponse.success(MessageCode.BAN_USER_SUCCESS.getMessage(), null);
    }

    @PostMapping("/unban")
    public ApiResponse<?> unbanUser(@RequestBody UserUnbanRequest userUnbanRequest) {
        userService.unbanUser(userUnbanRequest);
        return ApiResponse.success(MessageCode.UNBAN_USER_SUCCESS.getMessage(), null);
    }

    @PostMapping("/filterUser")
    public ApiResponse<Page<UserDetailResponse>> filterUser(@RequestBody FilterUserRequest filterUserRequest, Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.FILTER_USER_SUCCESS.getMessage(), userService.filterUser(filterUserRequest, adminId));
    }

    @PostMapping("/createAccount")
    public ApiResponse<NewAccountResponse> createAccount(@RequestBody UserAccountCreateRequest userAccountCreateRequest) {
        return ApiResponse.success(MessageCode.CREATE_ACCOUNT_SUCCESS.getMessage(), userService.createAccount(userAccountCreateRequest));
    }

    @GetMapping("/getUserStatistics")
    public ApiResponse<UserStatisticResponse> getUserStatistics(){
        return ApiResponse.success(MessageCode.GET_USER_STATISTIC_SUCCESS.getMessage(), userService.getUserStatistics());
    }

    @GetMapping("/getExpertDetail/{id}")
    public ApiResponse<ExpertDetailResponse> getExpertDetail(@PathVariable Long id){
        return ApiResponse.success(MessageCode.GET_EXPERT_DETAIL_SUCCESS.getMessage(), userService.getExpertDetail(id));
    }
}
