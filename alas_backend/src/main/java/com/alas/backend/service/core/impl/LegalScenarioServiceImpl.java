package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.request.notificationRequest.CreateNotificationRequest;
import com.alas.backend.dto.response.legalCaseResponse.AdminLegalScenarioResponse;
import com.alas.backend.dto.response.legalCaseResponse.CountScenarioByStatusResponse;
import com.alas.backend.dto.response.legalCaseResponse.CreateEditSubmitScenarioResponse;
import com.alas.backend.dto.response.legalCaseResponse.LegalScenarioResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalScenarioMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.LegalScenarioService;
import com.alas.backend.service.core.NotificationService;
import com.alas.backend.service.embedding.EmbeddingGenerationService;
import com.alas.backend.service.pinecone.PineconeVectorService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static com.alas.backend.utils.Validator.isBlank;

@Service
@RequiredArgsConstructor
public class LegalScenarioServiceImpl implements LegalScenarioService {
    private final LegalScenarioRepository legalScenarioRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final AIAnswerRepository aiAnswerRepository;
    private final NotificationService notificationService;
    private final EmbeddingGenerationService embeddingGenerationService;
    private final QuerySessionRepository querySessionRepository;
    private final PineconeVectorService pineconeVectorService;
    @Value("${pinecone.index-names.scenarios}")
    private String scenariosNamespace;

    @Override
    public Page<LegalScenarioResponse> getAllScenarios(GetAllScenariosRequest getAllScenariosRequest) {
        Pageable pageable = PageRequest.of(
                getAllScenariosRequest.getPage(),
                getAllScenariosRequest.getSize(),
                Sort.by("createdAt").descending());

        Page<LegalScenario> legalScenarios =
                legalScenarioRepository.findAllScenariosByStatus(
                        ScenarioStatus.VALID,
                        pageable
                );

        return LegalScenarioMapper.toLegalScenarioResponsePage(legalScenarios);
    }

    @Override
    public Page<LegalScenarioResponse> getAllLegalScenariosByUser(LegalScenarioByUserRequest legalScenarioByUserRequest) {
        User user = userRepository
                .findById(legalScenarioByUserRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        Pageable pageable = PageRequest.of(
                legalScenarioByUserRequest.getPage(),
                legalScenarioByUserRequest.getSize(),
                Sort.by("createdAt").descending()
        );

        Page<LegalScenario> legalScenarios = legalScenarioRepository.findByUserIdAndScenarioStatusNot(legalScenarioByUserRequest.getId(), ScenarioStatus.DELETED, pageable);
        return LegalScenarioMapper.toLegalScenarioResponsePage(legalScenarios);
    }

    @Override
    public Page<LegalScenarioResponse> filterScenarios(FilterScenarioRequest filterScenarioRequest) {
        if (filterScenarioRequest.getUserId() != null) {
            User user = userRepository
                    .findById(filterScenarioRequest.getUserId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
            if (user.getRole() != UserRole.EXPERT) {
                throw new BusinessException(ErrorCode.ACCESS_DENIED);
            }
        }

        Pageable pageable = PageRequest.of(
                filterScenarioRequest.getPage(),
                filterScenarioRequest.getSize(),
                Sort.by("createdAt").descending()
        );

        // check isManagementView = true và tồn tại userId
        if (Boolean.TRUE.equals(filterScenarioRequest.getIsManagementView()) && filterScenarioRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        // Xây dựng danh sách status để filter
        List<ScenarioStatus> statuses;

        if (Boolean.TRUE.equals(filterScenarioRequest.getIsManagementView())) {
            if (filterScenarioRequest.getScenarioStatus() != null) {
                // Expert quản lý, chọn status cụ thể  filter đúng status đó
                statuses = List.of(filterScenarioRequest.getScenarioStatus());
            } else {
                // Expert quản lý, không chọn status  lấy tất cả trừ DELETED
                statuses = List.of(
                        ScenarioStatus.VALID,
                        ScenarioStatus.INVALID,
                        ScenarioStatus.DRAFT,
                        ScenarioStatus.PENDING,
                        ScenarioStatus.PENDING_DELETE,
                        ScenarioStatus.PENDING_UNASSIGN
                );
            }
        } else {
            // User bình thường  luôn chỉ thấy VALID, PENDING_DELETE, PENDING_UNASSIGN
            statuses = List.of(
                    ScenarioStatus.VALID,
                    ScenarioStatus.PENDING_DELETE,
                    ScenarioStatus.PENDING_UNASSIGN
            );
        }

        Page<LegalScenario> scenarios;

        if (Boolean.TRUE.equals(filterScenarioRequest.getIsManagementView())) {
            scenarios = legalScenarioRepository
                    .filterScenariosByOwner(filterScenarioRequest.getCategory(),
                            filterScenarioRequest.getScenarioNumber(),
                            filterScenarioRequest.getTitle(),
                            filterScenarioRequest.getRelatedLaw(),
                            statuses,
                            filterScenarioRequest.getUserId(),
                            pageable);
        } else {
            scenarios = legalScenarioRepository
                    .filterScenarios(filterScenarioRequest.getCategory(),
                            filterScenarioRequest.getScenarioNumber(),
                            filterScenarioRequest.getTitle(),
                            filterScenarioRequest.getRelatedLaw(),
                            statuses,
                            filterScenarioRequest.getUserId(),
                            pageable);
        }

        if (scenarios.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_SCENARIO);
        }
        return LegalScenarioMapper.toLegalScenarioResponsePage(scenarios);
    }

    @Override
    public Page<AdminLegalScenarioResponse> adminFilterScenarios(FilterScenarioRequest filterScenarioRequest, Long adminId) {

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (admin.getRole() != UserRole.ADMIN) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        Pageable pageable = PageRequest.of(
                filterScenarioRequest.getPage(),
                filterScenarioRequest.getSize(),
                Sort.by("createdAt").descending()
        );

        Page<LegalScenario> scenarios = legalScenarioRepository
                .adminFilterScenarios(
                        filterScenarioRequest.getCategory(),
                        filterScenarioRequest.getScenarioNumber(),
                        filterScenarioRequest.getTitle(),
                        filterScenarioRequest.getRelatedLaw(),
                        filterScenarioRequest.getScenarioStatus(),
                        filterScenarioRequest.getUserId(),
                        pageable);
        if (scenarios.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_SCENARIO);
        }
        return LegalScenarioMapper.toAdminLegalScenarioResponsePage(scenarios);
    }

    @Override
    public LegalScenarioResponse findById(DetailScenarioRequest detailScenarioRequest) {
        LegalScenario legalScenario = legalScenarioRepository
                .findById(detailScenarioRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));
        return LegalScenarioMapper.toLegalScenarioResponse(legalScenario);
    }

    @Override
    public CreateEditSubmitScenarioResponse createScenario(CreateScenarioRequest createScenarioRequest) {
        if (createScenarioRequest == null)
            throw new BusinessException(ErrorCode.SCENARIO_REQUEST_NULL);

        if (isBlank(createScenarioRequest.getTitle()))
            throw new BusinessException(ErrorCode.SCENARIO_TITLE_REQUIRED);

        if (isBlank(createScenarioRequest.getSummary()))
            throw new BusinessException(ErrorCode.SCENARIO_SUMMARY_REQUIRED);

        if (isBlank(createScenarioRequest.getSituationDescription()))
            throw new BusinessException(ErrorCode.SCENARIO_DESCRIPTION_REQUIRED);

        if (isBlank(createScenarioRequest.getLegalQuestion()))
            throw new BusinessException(ErrorCode.SCENARIO_QUESTION_REQUIRED);

        if (isBlank(createScenarioRequest.getLegalAnalysis()))
            throw new BusinessException(ErrorCode.SCENARIO_ANALYSIS_REQUIRED);

        if (isBlank(createScenarioRequest.getAnswer()))
            throw new BusinessException(ErrorCode.SCENARIO_ANSWER_REQUIRED);

        if (createScenarioRequest.getLegalCategory() == null)
            throw new BusinessException(ErrorCode.SCENARIO_CATEGORY_REQUIRED);

        if (createScenarioRequest.getUserId() <= 0)
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_USER);

        User user = userRepository.findById(createScenarioRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        LegalScenario lastScenario = legalScenarioRepository
                .findTopByOrderByIdDesc()
                .orElse(null);

        Long nextId = (lastScenario == null) ? 1 : lastScenario.getId() + 1;

        if (legalScenarioRepository.existsActiveTitle(
                createScenarioRequest.getTitle().trim(),
                lastScenario != null ? lastScenario.getId() : null
        )) {
            throw new BusinessException(ErrorCode.SCENARIO_DUPLICATE_TITLE);
        }

        String scenarioNumber = "TH" + nextId + "/" + LocalDate.now().getYear();

        LegalScenario scenario = LegalScenarioMapper.toLegalScenario(createScenarioRequest);
        scenario.setScenarioNumber(scenarioNumber);
        scenario.setUser(user);
        scenario.setScenarioStatus(ScenarioStatus.DRAFT);
        scenario.setCreatedAt(LocalDateTime.now());
        scenario.setUpdatedAt(LocalDateTime.now());

        LegalScenario savedLegalScenario = legalScenarioRepository.save(scenario);

        CreateNotificationRequest createNotificationRequest = new CreateNotificationRequest();
        createNotificationRequest.setUserId(user.getId());
        createNotificationRequest.setNotificationType(NotificationType.SCENARIO_CREATED);
        createNotificationRequest.setTitle(MessageCode.CREATE_SCENARIO_SUCCESS.getMessage());
        createNotificationRequest.setMessage("Tình huống " + savedLegalScenario.getScenarioNumber() + " đã được tạo thành công.");
        createNotificationRequest.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
        createNotificationRequest.setTargetId(savedLegalScenario.getId());
        createNotificationRequest.setRedirectUrl("/legal-case-management/" + savedLegalScenario.getId());

        notificationService.createNotification(createNotificationRequest);

        return LegalScenarioMapper.toCreateEditSubmitScenarioResponse(savedLegalScenario);
    }

    @Override
    public CreateEditSubmitScenarioResponse editScenario(EditScenarioRequest editScenarioRequest) {
        if (editScenarioRequest == null)
            throw new BusinessException(ErrorCode.SCENARIO_REQUEST_NULL);

        if (editScenarioRequest.getUserId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_USER);
        }

        if (editScenarioRequest.getScenarioId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_ID);
        }

        if (isBlank(editScenarioRequest.getTitle()))
            throw new BusinessException(ErrorCode.SCENARIO_TITLE_REQUIRED);

        if (isBlank(editScenarioRequest.getSummary()))
            throw new BusinessException(ErrorCode.SCENARIO_SUMMARY_REQUIRED);

        if (isBlank(editScenarioRequest.getSituationDescription()))
            throw new BusinessException(ErrorCode.SCENARIO_DESCRIPTION_REQUIRED);

        if (isBlank(editScenarioRequest.getLegalQuestion()))
            throw new BusinessException(ErrorCode.SCENARIO_QUESTION_REQUIRED);

        if (isBlank(editScenarioRequest.getLegalAnalysis()))
            throw new BusinessException(ErrorCode.SCENARIO_ANALYSIS_REQUIRED);

        if (isBlank(editScenarioRequest.getAnswer()))
            throw new BusinessException(ErrorCode.SCENARIO_ANSWER_REQUIRED);

        if (editScenarioRequest.getLegalCategory() == null)
            throw new BusinessException(ErrorCode.SCENARIO_CATEGORY_REQUIRED);

        LegalScenario foundScenario = legalScenarioRepository
                .findById(editScenarioRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        User foundUser = userRepository
                .findById(editScenarioRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (foundScenario.getScenarioStatus() != ScenarioStatus.DRAFT && foundScenario.getScenarioStatus() != ScenarioStatus.INVALID) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_STATUS);
        }

        if (foundUser.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (!foundUser.getId().equals(editScenarioRequest.getUserId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (legalScenarioRepository.existsActiveTitle(editScenarioRequest.getTitle().trim(), foundScenario.getId())) {
            throw new BusinessException(ErrorCode.SCENARIO_DUPLICATE_TITLE);
        }

        foundScenario.setAnswer(editScenarioRequest.getAnswer());
        foundScenario.setCategory(editScenarioRequest.getLegalCategory());
        foundScenario.setLegalAnalysis(editScenarioRequest.getLegalAnalysis());
        foundScenario.setLegalQuestion(editScenarioRequest.getLegalQuestion());
        foundScenario.setSituationDescription(editScenarioRequest.getSituationDescription());
        foundScenario.setSummary(editScenarioRequest.getSummary());
        foundScenario.setTitle(editScenarioRequest.getTitle());
        foundScenario.setUpdatedAt(LocalDateTime.now());
        foundScenario.setLastEditedAt(LocalDateTime.now());

        LegalScenario savedLegalScenario = legalScenarioRepository.save(foundScenario);
        return LegalScenarioMapper.toCreateEditSubmitScenarioResponse(savedLegalScenario);
    }

    @Override
    public CreateEditSubmitScenarioResponse submitScenario(SubmitScenarioRequest submitScenarioRequest) {
        if (submitScenarioRequest == null) {
            throw new BusinessException(ErrorCode.SCENARIO_REQUEST_NULL);
        }

        if (submitScenarioRequest.getScenarioId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_ID);
        }

        if (submitScenarioRequest.getUserId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_USER);
        }

        LegalScenario foundScenario = legalScenarioRepository
                .findById(submitScenarioRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        User foundUser = userRepository
                .findById(submitScenarioRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (foundScenario.getScenarioStatus() != ScenarioStatus.DRAFT && foundScenario.getScenarioStatus() != ScenarioStatus.INVALID) {
            throw new BusinessException(ErrorCode.SCENARIO_SUBMIT_INVALID_STATUS);
        }

        if (foundScenario.getScenarioStatus() == ScenarioStatus.INVALID) {
            boolean isScenarioUpdated = foundScenario.getLastEditedAt() != null
                    && foundScenario.getLastEditedAt().isAfter(foundScenario.getRejectedAt());

            boolean isReferenceUpdated = false;

            if (foundScenario.getLegalReferences() != null) {
                for (ScenarioLegalReference ref : foundScenario.getLegalReferences()) {
                    if (ref.getUpdatedAt() != null
                            && ref.getUpdatedAt().isAfter(foundScenario.getRejectedAt())) {
                        isReferenceUpdated = true;
                        break; //Lý do dùng break là chỉ cần tìm đến cái nào đã thay đổi (true) là dùng luôn chứ không cần duyệt hết
                    }
                }
            }

            if (!isScenarioUpdated && !isReferenceUpdated) {
                throw new BusinessException(ErrorCode.SCENARIO_SUBMIT_NOT_UPDATE);
            }
        }

        if (foundScenario.getLegalReferences() == null || foundScenario.getLegalReferences().isEmpty()) {
            throw new BusinessException(ErrorCode.SCENARIO_SUBMIT_EMPTY_REFERENCE);
        }

        if (foundUser.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (!foundUser.getId().equals(submitScenarioRequest.getUserId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        foundScenario.setScenarioStatus(ScenarioStatus.PENDING);
        foundScenario.setSubmittedAt(LocalDateTime.now());

        LegalScenario submitedLegalScenario = legalScenarioRepository.save(foundScenario);

        Notification notification = new Notification();
        User foundFirstAdmin = userRepository.findFirstByRole(UserRole.ADMIN);
        notification.setUser(foundFirstAdmin);
        notification.setType(NotificationType.SCENARIO_SUBMITTED);
        notification.setTitle("Yêu cầu gửi duyệt tình huống");
        notification.setMessage("Chuyên gia \"" + foundUser.getFullName() + "\" đã gửi yêu cầu duyệt tình huống");
        notification.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
        notification.setTargetId(submitScenarioRequest.getScenarioId());
        notification.setRedirectUrl("/admin/legal-scenario-management");
        notificationRepository.save(notification);

        return LegalScenarioMapper.toCreateEditSubmitScenarioResponse(submitedLegalScenario);
    }

    @Override
    public void deleteScenario(DeleteScenarioRequest deleteScenarioRequest) {
        if (deleteScenarioRequest.getScenarioId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_ID);
        }

        if (deleteScenarioRequest.getUserId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_USER);
        }

        LegalScenario foundScenario = legalScenarioRepository
                .findById(deleteScenarioRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        User user = userRepository
                .findById(deleteScenarioRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (!foundScenario.getUser().getId().equals(deleteScenarioRequest.getUserId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        switch (foundScenario.getScenarioStatus()) {
            case DRAFT:
            case INVALID:
                foundScenario.setScenarioStatus(ScenarioStatus.DELETED);
                break;
            case PENDING:
                if (isBlank(deleteScenarioRequest.getReasonForDeleting())) {
                    throw new BusinessException(ErrorCode.EMPTY_SCENARIO_DELETE_REASON);
                }
                foundScenario.setScenarioStatus(ScenarioStatus.DELETED);
                foundScenario.setReasonForDeleting(deleteScenarioRequest.getReasonForDeleting());
                break;
            case VALID:
            case PENDING_UNASSIGN:
                if (isBlank(deleteScenarioRequest.getReasonForDeleting())) {
                    throw new BusinessException(ErrorCode.EMPTY_SCENARIO_DELETE_REASON);
                }
                foundScenario.setScenarioStatus(ScenarioStatus.PENDING_DELETE);
                foundScenario.setReasonForDeleting(deleteScenarioRequest.getReasonForDeleting());
                Notification notification = new Notification();
                User foundFirstAdmin = userRepository.findFirstByRole(UserRole.ADMIN);
                notification.setUser(foundFirstAdmin);
                notification.setType(NotificationType.SCENARIO_SUBMITTED);
                notification.setTitle("Yêu cầu xóa tình huống");
                notification.setMessage("Chuyên gia đã gửi yêu cầu duyệt tình huống");
                notification.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
                notification.setTargetId(foundScenario.getId());
                notification.setRedirectUrl("/admin/legal-scenario-management");
                notificationRepository.save(notification);
                break;
            default:
                throw new BusinessException(ErrorCode.SCENARIO_DELETE_INVALID_STATUS);
        }

        foundScenario.setUpdatedAt(LocalDateTime.now());
        legalScenarioRepository.save(foundScenario);
    }

    @Override
    public List<CountScenarioByStatusResponse> countScenarioByStatus(CountScenarioByStatusRequest request) {

        User user = userRepository
                .findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (user.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        List<Object[]> results = legalScenarioRepository.countScenarioGroupByStatus(request.getUserId());

        List<CountScenarioByStatusResponse> responseLists = new ArrayList<>();

        for (Object[] item : results) {
            ScenarioStatus scenarioStatus = (ScenarioStatus) item[0];
            long quantity = (long) item[1];
            CountScenarioByStatusResponse response = new CountScenarioByStatusResponse();
            response.setScenarioStatus(scenarioStatus);
            response.setQuantity(quantity);
            responseLists.add(response);
        }

        return responseLists;
    }


    // admin đếm số lượng tình huống theo trạng thái của tất cả chuyên gia, không phân biệt userId
    // không đếm tình huống có trạng thái DELETED, DRAFT
    @Override
    public List<CountScenarioByStatusResponse> countScenarioByStatusAdmin() {

        List<Object[]> results = legalScenarioRepository.countScenarioGroupByStatusAdmin();

        List<CountScenarioByStatusResponse> responseLists = new ArrayList<>();

        for (Object[] item : results) {
            ScenarioStatus scenarioStatus = (ScenarioStatus) item[0];
            long quantity = (long) item[1];
            CountScenarioByStatusResponse response = new CountScenarioByStatusResponse();
            response.setScenarioStatus(scenarioStatus);
            response.setQuantity(quantity);
            responseLists.add(response);
        }

        return responseLists;
    }

    @Override
    public void assignScenarioToAI(AssignScenarioToAIRequest assignScenarioToAIRequest) {
        if (assignScenarioToAIRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(assignScenarioToAIRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (assignScenarioToAIRequest.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        }

        LegalScenario foundLegalScenario = legalScenarioRepository
                .findById(assignScenarioToAIRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (!foundUser.getId().equals(foundLegalScenario.getUser().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (foundLegalScenario.getScenarioStatus() != ScenarioStatus.VALID) {
            throw new BusinessException(ErrorCode.SCENARIO_ASSIGN_INVALID_STATUS);
        }

        if (foundLegalScenario.getAssignedToAi() == true) {
            throw new BusinessException(ErrorCode.SCENARIO_ASSIGN_TRUE);
        }

        foundLegalScenario.setAssignedToAi(true);
        foundLegalScenario.setSyncedToPinecone(false);
        legalScenarioRepository.save(foundLegalScenario);

        embeddingGenerationService.generateScenarioEmbeddings();
    }

    @Override
    public void unAssignScenarioToAI(UnAssignScenarioToAIRequest unAssignScenarioToAIRequest) {
        if (unAssignScenarioToAIRequest.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(unAssignScenarioToAIRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (foundUser.getRole() != UserRole.EXPERT) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (unAssignScenarioToAIRequest.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        }

        LegalScenario foundLegalScenario = legalScenarioRepository
                .findById(unAssignScenarioToAIRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (!foundUser.getId().equals(foundLegalScenario.getUser().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if (!foundLegalScenario.getAssignedToAi()) {
            throw new BusinessException(ErrorCode.SCENARIO_ASSIGN_FALSE);
        }

        if (isBlank(unAssignScenarioToAIRequest.getReasonForCancelling())) {
            throw new BusinessException(ErrorCode.SCENARIO_UNASSIGN_LACK_REASON);
        }

        switch (foundLegalScenario.getScenarioStatus()) {
            case VALID:
                foundLegalScenario.setScenarioStatus(ScenarioStatus.PENDING_UNASSIGN);
                Notification notification = new Notification();
                User foundFirstAdmin = userRepository.findFirstByRole(UserRole.ADMIN);
                notification.setUser(foundFirstAdmin);
                notification.setType(NotificationType.SCENARIO_SUBMITTED);
                notification.setTitle("Yêu cầu dừng việc AI sử dụng tình huống");
                        notification.setMessage("Chuyên gia \"" + foundUser.getFullName() + "\" đã gửi dừng việc AI sử dụng tình huống");
                notification.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
                notification.setTargetId(foundLegalScenario.getId());
                notification.setRedirectUrl("/admin/legal-scenario-management" );
                notificationRepository.save(notification);
                break;
            case PENDING_UNASSIGN:
                throw new BusinessException(ErrorCode.SCENARIO_UNASSIGN_PENDING_UNASSIGN);
            default:
                throw new BusinessException(ErrorCode.SCENARIO_UNASSIGN_INVALID_STATUS);
        }

        // Chưa set assignedToAi = false ngay, chờ admin duyệt PENDING_UNASSIGN mới set
        foundLegalScenario.setReasonForCancelling(unAssignScenarioToAIRequest.getReasonForCancelling());


        legalScenarioRepository.save(foundLegalScenario);
    }

    // =================== Admin actions ===================

    @Override
    public void rejectScenario(RejectScenarioRequest rejectScenarioRequest) {
        if (rejectScenarioRequest.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        }
        if (rejectScenarioRequest.getReason() == null || rejectScenarioRequest.getReason().isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_REJECT_REASON);
        }

        LegalScenario legalScenario = legalScenarioRepository
                .findById(rejectScenarioRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (legalScenario.getScenarioStatus() != ScenarioStatus.PENDING) {
            throw new BusinessException(ErrorCode.SCENARIO_REJECT_INVALID_STATUS);
        }

        // từ chối tình huống, chuyển trạng thái về INVALID và cập nhật lý do từ chối vào rejectReason
        legalScenario.setScenarioStatus(ScenarioStatus.INVALID);
        legalScenario.setRejectReason(rejectScenarioRequest.getReason());
        legalScenario.setRejectedAt(LocalDateTime.now());

        Notification notification = new Notification();
        notification.setUser(legalScenario.getUser());
        notification.setType(NotificationType.SCENARIO_SUBMITTED);
        notification.setTitle("Từ chối yêu cầu duyệt tình huống");
        notification.setMessage("Admin không chấp nhận duyệt tình huống này của bạn");
        notification.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
        notification.setTargetId(legalScenario.getId());
        notification.setRedirectUrl("/legal-case-management/" + legalScenario.getId());
        notificationRepository.save(notification);

        legalScenarioRepository.save(legalScenario);
    }

    @Override
    public void approveScenario(ApproveScenarioRequest approveScenarioRequest) {
        if (approveScenarioRequest.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        }

        LegalScenario legalScenario = legalScenarioRepository
                .findById(approveScenarioRequest.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (legalScenario.getScenarioStatus() != ScenarioStatus.PENDING) {
            throw new BusinessException(ErrorCode.SCENARIO_APPROVE_INVALID_STATUS);
        }

        // chấp nhận tình huống, chuyển trạng thái về VALID
        legalScenario.setScenarioStatus(ScenarioStatus.VALID);

        Notification notification = new Notification();
        notification.setUser(legalScenario.getUser());
        notification.setType(NotificationType.SCENARIO_SUBMITTED);
        notification.setTitle("Chấp nhận yêu cầu duyệt tình huống");
        notification.setMessage("Admin chấp nhận duyệt tình huống này của bạn");
        notification.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
        notification.setTargetId(legalScenario.getId());
        notification.setRedirectUrl("/legal-case-management/" + legalScenario.getId());
        notificationRepository.save(notification);

        legalScenarioRepository.save(legalScenario);
    }

    @Override
    public void handleRequestDeleteScenario(HandleRequestDeleteScenarioRequest request) {
        if (request.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        } else if (request.getScenarioId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_ID);
        }
        LegalScenario legalScenario = legalScenarioRepository.findById(request.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (legalScenario.getScenarioStatus() != ScenarioStatus.PENDING_DELETE) {
            throw new BusinessException(ErrorCode.SCENARIO_HANDLE_DELETE_INVALID_STATUS);
        }

        if (request.getHandleActionType() == null) {
            throw new BusinessException(ErrorCode.EMPTY_HANDLE_ACTION_TYPE);
        }

        if (request.getHandleActionType() == HandleDeleteUnAssignActionType.REJECT) {
            legalScenario.setScenarioStatus(ScenarioStatus.VALID);
            legalScenario.setReasonForDeleting(null);
        } else if (request.getHandleActionType() == HandleDeleteUnAssignActionType.APPROVE) {
            legalScenario.setScenarioStatus(ScenarioStatus.DELETED);
            pineconeVectorService.deleteVector(scenariosNamespace, legalScenario.getId().toString());
            legalScenario.setAssignedToAi(false);
            List<AIAnswer> foundAIAnswers = aiAnswerRepository.findByScenarioId(legalScenario.getId());
            if (!foundAIAnswers.isEmpty()) {
                for (AIAnswer aiAnswer : foundAIAnswers) {
                    aiAnswer.setWarningSimilarCases("Tình huống của câu trả lời này có thể đã bị xóa, bạn cân nhắc khi tham khảo câu trả lời này.");
                    aiAnswerRepository.save(aiAnswer);
                    QuerySession updateQuerySession = querySessionRepository
                            .findById(aiAnswer.getSession().getId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));
                    updateQuerySession.setHasWarningSimilarCases(true);
                    querySessionRepository.save(updateQuerySession);
                }
            }
        } else {
            throw new BusinessException(ErrorCode.INVALID_HANDLE_ACTION_TYPE);
        }

        LegalScenario savedLegalScenario = legalScenarioRepository.save(legalScenario);

        CreateNotificationRequest createNotificationRequest = new CreateNotificationRequest();
        createNotificationRequest.setUserId(legalScenario.getUser().getId());

        if ((request.getHandleActionType() == HandleDeleteUnAssignActionType.REJECT)) {
            createNotificationRequest.setNotificationType(NotificationType.SCENARIO_REJECT_DELETED);
            createNotificationRequest.setTitle(MessageCode.REQUEST_DELETE_SCENARIO_REJECTED.getMessage());
            createNotificationRequest.setMessage("Tình huống " + savedLegalScenario.getScenarioNumber() + " chưa được xóa.");
        } else {
            createNotificationRequest.setNotificationType(NotificationType.SCENARIO_APPROVED_DELETED);
            createNotificationRequest.setTitle(MessageCode.REQUEST_DELETE_SCENARIO_APPROVED.getMessage());
            createNotificationRequest.setMessage("Tình huống " + savedLegalScenario.getScenarioNumber() + " đã được quản trị viên xóa.");
        }

        createNotificationRequest.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
        createNotificationRequest.setTargetId(savedLegalScenario.getId());
        createNotificationRequest.setRedirectUrl("/legal-case-management/" + savedLegalScenario.getId());

        notificationService.createNotification(createNotificationRequest);

    }

    @Override
    public void handleRequestUnassignScenario(HandleRequestUnAssignScenarioRequest request) {
        if (request.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        } else if (request.getScenarioId() <= 0) {
            throw new BusinessException(ErrorCode.SCENARIO_INVALID_ID);
        }
        LegalScenario legalScenario = legalScenarioRepository.findById(request.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (legalScenario.getScenarioStatus() != ScenarioStatus.PENDING_UNASSIGN) {
            throw new BusinessException(ErrorCode.SCENARIO_HANDLE_UNASSIGN_INVALID_STATUS);
        }

        if (request.getHandleActionType() == null) {
            throw new BusinessException(ErrorCode.EMPTY_HANDLE_ACTION_TYPE);
        }

        if (request.getHandleActionType() == HandleDeleteUnAssignActionType.REJECT) {
            legalScenario.setScenarioStatus(ScenarioStatus.VALID);
            legalScenario.setReasonForCancelling(null);
            legalScenario.setAssignedToAi(true);
        } else if (request.getHandleActionType() == HandleDeleteUnAssignActionType.APPROVE) {
            legalScenario.setScenarioStatus(ScenarioStatus.VALID);
            pineconeVectorService.deleteVector(scenariosNamespace, legalScenario.getId().toString());
            legalScenario.setAssignedToAi(false);
            List<AIAnswer> foundAIAnswers = aiAnswerRepository.findByScenarioId(legalScenario.getId());

            if (!foundAIAnswers.isEmpty()) {
                for (AIAnswer aiAnswer : foundAIAnswers) {
                    aiAnswer.setWarningSimilarCases("Tình huống của câu trả lời này có thể đã bị xóa, bạn cân nhắc khi tham khảo câu trả lời này.");
                    aiAnswerRepository.save(aiAnswer);
                    QuerySession updateQuerySession = querySessionRepository
                            .findById(aiAnswer.getSession().getId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));
                    updateQuerySession.setHasWarningSimilarCases(true);
                    querySessionRepository.save(updateQuerySession);
                }
            }
        } else {
            throw new BusinessException(ErrorCode.INVALID_HANDLE_ACTION_TYPE);
        }

        LegalScenario savedLegalScenario = legalScenarioRepository.save(legalScenario);

        CreateNotificationRequest createNotificationRequest = new CreateNotificationRequest();
        createNotificationRequest.setUserId(legalScenario.getUser().getId());

        if ((request.getHandleActionType() == HandleDeleteUnAssignActionType.REJECT)) {
            createNotificationRequest.setNotificationType(NotificationType.SCENARIO_REJECT_UNASSIGN);
            createNotificationRequest.setTitle(MessageCode.REQUEST_UNASSIGN_SCENARIO_REJECTED.getMessage());
            createNotificationRequest.setMessage("Tình huống " + savedLegalScenario.getScenarioNumber() + " chưa được chấp nhận bỏ gán AI.");
        } else {
            createNotificationRequest.setNotificationType(NotificationType.SCENARIO_APPROVED_UNASSIGN);
            createNotificationRequest.setTitle(MessageCode.REQUEST_UNASSIGN_SCENARIO_APPROVED.getMessage());
            createNotificationRequest.setMessage("Tình huống " + savedLegalScenario.getScenarioNumber() + " đã được quản trị viên bỏ gán AI.");
        }

        createNotificationRequest.setTargetType(NotificationTargetType.LEGAL_SCENARIO);
        createNotificationRequest.setTargetId(savedLegalScenario.getId());
        createNotificationRequest.setRedirectUrl("/legal-case-management/" + savedLegalScenario.getId());

        notificationService.createNotification(createNotificationRequest);
    }
}
