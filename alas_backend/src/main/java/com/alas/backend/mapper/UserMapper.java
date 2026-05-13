package com.alas.backend.mapper;

import com.alas.backend.dto.response.authResponse.RegisterResponse;
import com.alas.backend.dto.response.userResponse.ExpertBriefDetailResponse;
import com.alas.backend.dto.response.userResponse.ExpertDetailResponse;
import com.alas.backend.dto.response.userResponse.NewAccountResponse;
import com.alas.backend.dto.response.userResponse.UserDetailResponse;
import com.alas.backend.model.User;
import com.alas.backend.model.UserProfile;
import org.springframework.data.domain.Page;

import java.util.ArrayList;
import java.util.List;

public class UserMapper {
    public static UserDetailResponse toUserDetailResponse(User user) {
        UserDetailResponse userDetailResponse = new UserDetailResponse();

        userDetailResponse.setId(user.getId());
        userDetailResponse.setAvatar(user.getAvatar());
        userDetailResponse.setEmail(user.getEmail());
        userDetailResponse.setPhone(user.getPhone());
        userDetailResponse.setFullName(user.getFullName());
        userDetailResponse.setDob(user.getDob());
        userDetailResponse.setAuthProvider(user.getAuthProvider());
        userDetailResponse.setRole(user.getRole());
        userDetailResponse.setStatus(user.getStatus());
        userDetailResponse.setCreatedAt(user.getCreatedAt());
        userDetailResponse.setBanReason(user.getBanReason());
        userDetailResponse.setUnbanReason(user.getUnbanReason());

        if(user.getProfile() != null) {
            userDetailResponse.setProfession(user.getProfile().getProfession());
            userDetailResponse.setSpecialization(user.getProfile().getSpecialization());
        }

        return userDetailResponse;
    }

    public static List<UserDetailResponse> toUserDetailResponseList(List<User> userList) {
        return userList.stream()
                .map(UserMapper::toUserDetailResponse)
                .toList();
    }

    public static Page<UserDetailResponse> toUserDetailResponsePage(Page<User> userPage) {
        return userPage.map(UserMapper::toUserDetailResponse);
    }

    public static ExpertDetailResponse toExpertDetailResponse(UserProfile profile) {
        ExpertDetailResponse res = new ExpertDetailResponse();
        res.setId(profile.getId());
        res.setUserId(profile.getUser().getId());
        res.setExpertName(profile.getUser().getFullName());
        res.setProfession(profile.getProfession());
        res.setSpecialization(profile.getSpecialization());
        res.setBio(profile.getBio());
        res.setBarAssociationNumber(profile.getBarAssociationNumber());
        res.setLicenseIssuedDate(profile.getLicenseIssuedDate());
        res.setWorkplace(profile.getWorkplace());
        res.setAddress(profile.getAddress());
        res.setStatus(profile.getStatus());
        return res;
    }

    public static RegisterResponse toRegisterResponse(User user) {
        RegisterResponse registerResponse = new RegisterResponse();

        registerResponse.setId(user.getId());
        registerResponse.setEmail(user.getEmail());
        registerResponse.setFullName(user.getFullName());
        registerResponse.setRole(user.getRole());
        registerResponse.setStatus(user.getStatus());
        registerResponse.setCreatedAt(user.getCreatedAt());

        return registerResponse;
    }

    public static ExpertBriefDetailResponse toExpertBriefDetailResponse(User user, UserProfile profile) {
        ExpertBriefDetailResponse expertBriefDetailResponse = new ExpertBriefDetailResponse();

        expertBriefDetailResponse.setId(user.getId());
        expertBriefDetailResponse.setEmail(user.getEmail());
        expertBriefDetailResponse.setFullName(user.getFullName());
        expertBriefDetailResponse.setPhone(user.getPhone());
        expertBriefDetailResponse.setProfession(profile.getProfession());
        expertBriefDetailResponse.setSpecialization(profile.getSpecialization());

        return expertBriefDetailResponse;
    }

    public static NewAccountResponse toNewAccountResponse(User user) {
        NewAccountResponse newAccountResponse = new NewAccountResponse();

        newAccountResponse.setId(user.getId());
        newAccountResponse.setEmail(user.getEmail());
        newAccountResponse.setAvatar(user.getAvatar());
        newAccountResponse.setPhone(user.getPhone());
        newAccountResponse.setFullName(user.getFullName());
        newAccountResponse.setDob(user.getDob());
        newAccountResponse.setAuthProvider(user.getAuthProvider());
        newAccountResponse.setRole(user.getRole());
        newAccountResponse.setStatus(user.getStatus());
        newAccountResponse.setCreatedAt(user.getCreatedAt());

        return newAccountResponse;
    }
}
