package com.rpmas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record PublicationAuthorRequest(
    @NotNull Long authorId,
    @NotNull @Positive Integer authorOrder,
    String correspondingAuthor,
    String contributionNote
) {
}
