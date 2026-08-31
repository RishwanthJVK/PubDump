package com.rpmas.dto;

import jakarta.validation.constraints.NotNull;

public record CitationRequest(
    @NotNull Long citedPublicationId,
    String citationContext
) {
}
