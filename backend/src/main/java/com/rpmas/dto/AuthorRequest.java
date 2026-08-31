package com.rpmas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record AuthorRequest(
    @NotBlank String firstName,
    @NotBlank String lastName,
    String email,
    String orcid,
    @Size(min = 2, max = 2) String countryCode,
    @Valid List<AffiliationRequest> affiliations
) {
}
