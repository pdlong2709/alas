package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.userRequest.ExpertDetailRequest;
import com.alas.backend.dto.request.userRequest.GetAllUserByRoleAndStatusRequest;
import com.alas.backend.dto.request.userRequest.GetRandomExpertRequest;
import com.alas.backend.dto.request.userRequest.UserDetailRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.userResponse.ExpertDetailResponse;
import com.alas.backend.dto.response.userResponse.UserDetailResponse;
import com.alas.backend.service.core.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/alas/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/userDetail")
    public ApiResponse<UserDetailResponse> getMyProfile(Authentication authentication){
        long id = Long.parseLong(authentication.getName());
        UserDetailResponse userDetailResponse = userService.getCommonUserDetail(id);
        return ApiResponse.success("Get profile successfully!", userDetailResponse);
    }

    @GetMapping("/expertDetail")
    public ApiResponse<ExpertDetailResponse> getExpertDetail(Authentication authentication){
        long id = Long.parseLong(authentication.getName());
        ExpertDetailResponse expertDetailResponse = userService.getExpertDetail(id);
        return ApiResponse.success("Get expert detail sucessfully!",  expertDetailResponse);
    }

    @PostMapping("/updateUserDetail")
    public ApiResponse<UserDetailResponse> updateUserDetail(
            @RequestPart("userInfo") UserDetailRequest userDetailRequest,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar){
        UserDetailResponse userDetailResponse = userService.updateCommonUserDetail(userDetailRequest, avatar);
        return ApiResponse.success("Update user detail successfully!", userDetailResponse);
    }

    @PostMapping("/updateExpertDetail")
    public ApiResponse<ExpertDetailResponse> updateExpertDetail(@RequestBody ExpertDetailRequest expertDetailRequest){
        ExpertDetailResponse expertDetailResponse = userService.updateExpertDetail(expertDetailRequest);
        return ApiResponse.success("Update expert detail successfully!", expertDetailResponse);
    }

    @PostMapping("/getAllUsersByRoleAndStatus")
    public ApiResponse<List<UserDetailResponse>> getAllUsersByRoleAndStatus(@RequestBody GetAllUserByRoleAndStatusRequest getAllUserByRoleAndStatusRequest){
        List<UserDetailResponse> expertDetailResponse = userService.getAllUserByRoleAndStatus(getAllUserByRoleAndStatusRequest);
        return ApiResponse.success(MessageCode.GET_ALL_USERS_BY_ROLE_AND_STATUS_SUCCESS.getMessage(), expertDetailResponse);
    }

    @PostMapping("/getRandomExpert")
    public ApiResponse<UserDetailResponse> getRandomExpert(@RequestBody GetRandomExpertRequest getRandomExpertRequest){
        UserDetailResponse expertDetailResponse = userService.getRandomExpert(getRandomExpertRequest);
        return ApiResponse.success(MessageCode.GET_RANDOM_EXPERT_SUCCESS.getMessage(), expertDetailResponse);
    }
}
