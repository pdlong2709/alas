package com.alas.backend.dto.response.userResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ExpertDetailResponse {
    private long id;
    private long userId;
    private String expertName;
    private String profession;
    private String specialization;
    private String bio;
    private String barAssociationNumber;
    private LocalDate licenseIssuedDate;
    private String workplace;
    private String address;
    private Boolean status;
}
