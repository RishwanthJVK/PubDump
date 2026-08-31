package com.rpmas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record PublicationRequest(
    @NotBlank String title,
    String abstractText,
    @NotNull @Min(1900) @Max(2100) Integer publicationYear,
    String publicationDate,
    @NotBlank String publicationType,
    String venueName,
    @NotBlank(message = "DOI is mandatory") String doi,
    String isbn,
    String languageCode,
    @Valid @NotEmpty List<PublicationAuthorRequest> authors,
    @Valid List<CitationRequest> citations,
    String link
) {
}
