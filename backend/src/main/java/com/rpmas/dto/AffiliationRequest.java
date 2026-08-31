package com.rpmas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AffiliationRequest(
    @NotNull Long institutionId,
    @NotBlank String startDate,
    String endDate,
    String roleTitle,
    String primaryAffiliation
) {
}
