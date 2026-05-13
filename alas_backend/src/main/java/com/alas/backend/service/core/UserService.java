package com.alas.backend.service.core;

import com.alas.backend.dto.request.userRequest.*;
import com.alas.backend.dto.response.userResponse.ExpertDetailResponse;
import com.alas.backend.dto.response.userResponse.NewAccountResponse;
import com.alas.backend.dto.response.userResponse.UserDetailResponse;
import com.alas.backend.dto.response.userResponse.UserStatisticResponse;
import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface UserService {
    UserDetailResponse getCommonUserDetail(Long id);

    ExpertDetailResponse getExpertDetail(Long id);

    UserDetailResponse updateCommonUserDetail(UserDetailRequest userDetailRequest, MultipartFile avatar);

    ExpertDetailResponse updateExpertDetail(ExpertDetailRequest expertDetailRequest);

    void banUser(UserBanRequest userBanRequest, Long adminId);

    void unbanUser(UserUnbanRequest userUnbanRequest);
    List<UserDetailResponse> getAllUserByRoleAndStatus(GetAllUserByRoleAndStatusRequest getAllUserByRoleAndStatus);

    UserDetailResponse getRandomExpert(GetRandomExpertRequest getRandomExpertRequest);

    NewAccountResponse createAccount(UserAccountCreateRequest userAccountCreateRequest);

    Page<UserDetailResponse> filterUser(FilterUserRequest filterUserRequest, Long adminId);

    UserStatisticResponse getUserStatistics();
}
