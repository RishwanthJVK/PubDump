package com.rpmas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PublicationKeywordRequest(
    @NotBlank String keywordName,
    @NotNull Double relevanceScore
) {
}
