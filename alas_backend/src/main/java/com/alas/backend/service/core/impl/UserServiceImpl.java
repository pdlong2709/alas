package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.request.userRequest.*;
import com.alas.backend.common.enums.AuthProvider;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import com.alas.backend.dto.response.userResponse.ExpertDetailResponse;
import com.alas.backend.dto.response.userResponse.NewAccountResponse;
import com.alas.backend.dto.response.userResponse.UserDetailResponse;
import com.alas.backend.dto.response.userResponse.UserStatisticResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.UserMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.model.User;
import com.alas.backend.model.UserProfile;
import com.alas.backend.repository.UserProfileRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.service.core.EmailService;
import com.alas.backend.service.core.UserService;
import com.alas.backend.service.storage.CloudinaryService;

import static com.alas.backend.utils.Validator.isBlank;
import static com.alas.backend.utils.PasswordGenerator.generatePassword;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import java.util.regex.Pattern;

@Service
@Transactional
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final CloudinaryService cloudinaryService;
    private final NotificationRepository notificationRepository;
    private final QueryMessageRepository queryMessageRepository;
    private final AIAnswerRepository aiAnswerRepository;
    private final ExpertReviewRepository expertReviewRepository;
    private final Random random = new Random();
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private static final Pattern phonePattern = Pattern.compile("^\\d{10,11}$");

    @Override
    public UserDetailResponse getCommonUserDetail(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        return UserMapper.toUserDetailResponse(user);
    }

    @Override
    public ExpertDetailResponse getExpertDetail(Long id) {
        UserProfile profile = userProfileRepository
                .findUserProfileByUserId(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        return UserMapper.toExpertDetailResponse(profile);
    }

    @Override
    public UserDetailResponse updateCommonUserDetail(UserDetailRequest userDetailRequest, MultipartFile avatar) {
        User user = userRepository
                .findById(userDetailRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (userDetailRequest.getFullName() != null) {
            user.setFullName(userDetailRequest.getFullName());
        }
        if (avatar != null && !avatar.isEmpty()) {
            String avatarUrl = cloudinaryService.uploadAvatar(avatar);
            user.setAvatar(avatarUrl);
        }
        if (userDetailRequest.getEmail() != null) {
            user.setEmail(userDetailRequest.getEmail());
        }
        if (userDetailRequest.getPhone() != null) {
            user.setPhone(userDetailRequest.getPhone());
        }
        if (userDetailRequest.getDob() != null) {
            user.setDob(userDetailRequest.getDob());
        }

        User savedUser = userRepository.save(user);

        Notification newNotification = new Notification();
        newNotification.setUser(user);
        newNotification.setType(NotificationType.USER_PROFILE_UPDATED);
        newNotification.setTitle(MessageCode.DELETE_QUERY_SESSION_SUCCESS.getMessage());
        newNotification.setMessage("Bạn vừa chỉnh sửa thông tin cá nhân");
        newNotification.setTargetType(NotificationTargetType.PROFILE);
        newNotification.setTargetId(savedUser.getId());
        newNotification.setRedirectUrl("/profile");
        notificationRepository.save(newNotification);
        return UserMapper.toUserDetailResponse(user);
    }

    @Override
    public ExpertDetailResponse updateExpertDetail(ExpertDetailRequest expertDetailRequest) {
        User user = userRepository
                .findById(expertDetailRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        UserProfile profile = userProfileRepository
                .findUserProfileByUserId(expertDetailRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (expertDetailRequest.getProfession() != null) {
            profile.setProfession(expertDetailRequest.getProfession());
        }
        if (expertDetailRequest.getSpecialization() != null) {
            profile.setSpecialization(expertDetailRequest.getSpecialization());
        }
        if (expertDetailRequest.getBio() != null) {
            profile.setBio(expertDetailRequest.getBio());
        }
        if (expertDetailRequest.getBarAssociationNumber() != null) {
            profile.setBarAssociationNumber(expertDetailRequest.getBarAssociationNumber());
        }
        if (expertDetailRequest.getLicenseIssuedDate() != null) {
            profile.setLicenseIssuedDate(expertDetailRequest.getLicenseIssuedDate());
        }
        if (expertDetailRequest.getWorkplace() != null) {
            profile.setWorkplace(expertDetailRequest.getWorkplace());
        }
        if (expertDetailRequest.getAddress() != null) {
            profile.setAddress(expertDetailRequest.getAddress());
        }
        if (expertDetailRequest.getStatus() != null) {
            profile.setStatus(expertDetailRequest.getStatus());
        }

        UserProfile savedUserProfile = userProfileRepository.save(profile);

        Notification newNotification = new Notification();
        newNotification.setUser(user);
        newNotification.setType(NotificationType.EXPERT_PROFILE_UPDATED);
        newNotification.setTitle(MessageCode.DELETE_QUERY_SESSION_SUCCESS.getMessage());
        newNotification.setMessage("Bạn vừa chỉnh sửa thông tin cá nhân");
        newNotification.setTargetType(NotificationTargetType.PROFILE);
        newNotification.setTargetId(savedUserProfile.getId());
        newNotification.setRedirectUrl("/profile");
        notificationRepository.save(newNotification);

        return UserMapper.toExpertDetailResponse(profile);
    }

    @Override
    public UserStatisticResponse getUserStatistics() {

        Object[] userStats = (Object[]) userRepository.getUserStatistics();

        UserStatisticResponse responseStatistics = new UserStatisticResponse();
        Long totalAccounts = ((Number) userStats[0]).longValue();
        Long totalUsers = userStats[1] != null ? ((Number) userStats[1]).longValue() : 0L;
        Long totalExperts = userStats[2] != null ? ((Number) userStats[2]).longValue() : 0L;
        Long totalAdmins = userStats[3] != null ? ((Number) userStats[3]).longValue() : 0L;
        Long activeAccounts = userStats[4] != null ? ((Number) userStats[4]).longValue() : 0L;
        Long inactiveAccounts = userStats[5] != null ? ((Number) userStats[5]).longValue() : 0L;

        //use another repository method to get login account today and created account today because of the time condition
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime start = LocalDate.now().atStartOfDay();
        LocalDateTime end = start.plusDays(1);
        Long loginAccountToday = userRepository.countByLastLoginAtBetween(start,end);
        Long createdAccountToday = userRepository.countByCreatedAtBetween(start,end);

        responseStatistics.setTotalAccounts(totalAccounts);
        responseStatistics.setTotalUsers(totalUsers);
        responseStatistics.setTotalExperts(totalExperts);
        responseStatistics.setTotalAdmins(totalAdmins);
        responseStatistics.setActiveAccounts(activeAccounts);
        responseStatistics.setInactiveAccounts(inactiveAccounts);
        responseStatistics.setLoginAccountToday(loginAccountToday);
        responseStatistics.setCreatedAccountToday(createdAccountToday);
        return responseStatistics;
    }

    @Override
    public Page<UserDetailResponse> filterUser(FilterUserRequest filterUserRequest, Long adminId) {
        if (filterUserRequest.getUserRole() == null) {
            throw new BusinessException(ErrorCode.INVALID_USER_ROLE);
        }

        Pageable pageable = PageRequest.of(
                filterUserRequest.getPage(),
                filterUserRequest.getSize(),
                Sort.by("createdAt").descending()
        );

        Page<User> users = userRepository.filterUsers(
                filterUserRequest.getEmail(),
                filterUserRequest.getFullName(),
                filterUserRequest.getUserRole(),
                filterUserRequest.getPhone(),
                filterUserRequest.getStatus(),
                filterUserRequest.getBarAssociationNumber(),
                filterUserRequest.getSpecialization(),
                adminId,
                pageable
        );
        if (users.isEmpty()) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND);
        }

        return UserMapper.toUserDetailResponsePage(users);
    }

    @Override
    public void banUser(UserBanRequest userBanRequest, Long adminId) {
        if (userBanRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }
        if (userBanRequest.getReason() == null || userBanRequest.getReason().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_BAN_REASON);
        }

        if(adminId.equals(userBanRequest.getUserId())) {
            throw new BusinessException(ErrorCode.CANNOT_BAN_SELF);
        }

        User user = userRepository
                .findById(userBanRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new BusinessException(ErrorCode.USER_ALREADY_BANNED);
        }

        user.setStatus(UserStatus.INACTIVE);
        user.setBanReason(userBanRequest.getReason());
        userRepository.save(user);
    }

    @Override
    public void unbanUser(UserUnbanRequest userUnbanRequest) {
        if (userUnbanRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }
        if (userUnbanRequest.getReason() == null || userUnbanRequest.getReason().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_UNBAN_REASON);
        }

        User user = userRepository
                .findById(userUnbanRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getStatus() == UserStatus.ACTIVE) {
            throw new BusinessException(ErrorCode.USER_ALREADY_ACTIVE);
        }

        user.setStatus(UserStatus.ACTIVE);
        user.setUnbanReason(userUnbanRequest.getReason());
        userRepository.save(user);
    }

    @Override
    public List<UserDetailResponse> getAllUserByRoleAndStatus(GetAllUserByRoleAndStatusRequest getAllUserByRoleAndStatus) {
        if (getAllUserByRoleAndStatus.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(getAllUserByRoleAndStatus.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (!UserRole.USER.equals(foundUser.getRole())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        List<User> users = userRepository.findAllByRoleAndStatus(
                getAllUserByRoleAndStatus.getUserRole(),
                getAllUserByRoleAndStatus.getUserStatus());

        if(users.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_EXPERT);
        }

        return UserMapper.toUserDetailResponseList(users);
    }

    @Override
    public UserDetailResponse getRandomExpert(GetRandomExpertRequest request) {

        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        if (request.getMessageId() == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_QUERY_MESSAGE);
        }

        User foundUser = userRepository
                .findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (!UserRole.USER.equals(foundUser.getRole())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        QueryMessage foundMessage = queryMessageRepository.findById(request.getMessageId())
                .orElse(null);

        if (foundMessage == null) {
            AIAnswer aiAnswer = aiAnswerRepository.findById(request.getMessageId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_MESSAGE));

            foundMessage = aiAnswer.getQueryMessage();
        }

        QuerySession foundSession = foundMessage.getSession();

        if (foundSession == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION);
        }

        if (!foundUser.getId().equals(foundSession.getUser().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        // lấy danh sách expert
        List<User> experts = userRepository.findAllByRoleAndStatus(
                UserRole.EXPERT,
                UserStatus.ACTIVE
        );

        if (experts == null || experts.isEmpty()) {
            throw new BusinessException(ErrorCode.EXPERT_NOT_AVAILABLE);
        }

        Map<User, Long> workloadMap = new HashMap<>();

        for (User expert : experts) {

            long pendingCount = expertReviewRepository.countByExpertIdAndStatus(
                    expert.getId(),
                    ReviewStatus.PENDING
            );

            if (pendingCount < 10) {
                workloadMap.put(expert, pendingCount);
            }
        }

        if (workloadMap.isEmpty()) {
            throw new BusinessException(ErrorCode.EXPERT_OVERLOADED);
        }

        // tìm workload nhỏ nhất
        long minLoad = Long.MAX_VALUE;

        for (Long value : workloadMap.values()) {
            if (value < minLoad) {
                minLoad = value;
            }
        }

        // lấy nhóm expert ít việc nhất
        List<User> leastBusyExperts = new ArrayList<>();

        for (Map.Entry<User, Long> entry : workloadMap.entrySet()) {
            if (entry.getValue() == minLoad) {
                leastBusyExperts.add(entry.getKey());
            }
        }

        if (leastBusyExperts.isEmpty()) {
            throw new BusinessException(ErrorCode.EXPERT_NOT_AVAILABLE);
        }

        // random expert
        int randomIndex = ThreadLocalRandom
                .current()
                .nextInt(leastBusyExperts.size());

        User selectedExpert = leastBusyExperts.get(randomIndex);

        return UserMapper.toUserDetailResponse(selectedExpert);
    }

    @Override
    public NewAccountResponse createAccount(UserAccountCreateRequest userAccountCreateRequest) {
        if (isBlank(userAccountCreateRequest.getEmail())) {
            throw new BusinessException(ErrorCode.EMPTY_EMAIL);
        }
        if (isBlank(userAccountCreateRequest.getFullName())) {
            throw new BusinessException(ErrorCode.BLANK_NAME);
        }
        if (userAccountCreateRequest.getAccountType() == null) {
            throw new BusinessException(ErrorCode.INVALID_USER_ACCOUNT_TYPE);
        }

        if (userRepository.existsByEmail(userAccountCreateRequest.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        UserRole role = switch (userAccountCreateRequest.getAccountType()) {
            case ADMIN -> UserRole.ADMIN;
            case EXPERT -> UserRole.EXPERT;
            default -> throw new BusinessException(ErrorCode.INVALID_USER_ACCOUNT_TYPE);
        };

        if(!isBlank(userAccountCreateRequest.getPhone())){
           if(!phonePattern.matcher(userAccountCreateRequest.getPhone()).matches()){
               throw new BusinessException(ErrorCode.INVALID_PHONE);
           }
        }

        String generatedPassword = generatePassword(8);

        User newAccount = new User();
        newAccount.setEmail(userAccountCreateRequest.getEmail());
        newAccount.setFullName(userAccountCreateRequest.getFullName());
        newAccount.setPhone(userAccountCreateRequest.getPhone());
        newAccount.setPassword(passwordEncoder.encode(generatedPassword));
        newAccount.setRole(role);
        newAccount.setStatus(UserStatus.ACTIVE);
        newAccount.setAuthProvider(AuthProvider.LOCAL);

        User savedAccount = userRepository.save(newAccount);

        if (role == UserRole.EXPERT) {
            UserProfile profile = new UserProfile();
            profile.setUser(savedAccount);
            profile.setStatus(true);
            userProfileRepository.save(profile);
        }

        emailService.sendAccountCredentialsEmail(savedAccount.getEmail(), savedAccount.getFullName(), generatedPassword);

        NewAccountResponse response = UserMapper.toNewAccountResponse(savedAccount);
        response.setPassword(generatedPassword);
        return response;
    }

}
