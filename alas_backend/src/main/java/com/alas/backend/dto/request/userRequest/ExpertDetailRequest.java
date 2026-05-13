package com.alas.backend.dto.request.userRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ExpertDetailRequest {
    private Long id;
    private Long userId;
    private String profession;
    private String specialization;
    private String bio;
    private String barAssociationNumber;
    private LocalDate licenseIssuedDate;
    private String workplace;
    private String address;
    private Boolean status;
}
