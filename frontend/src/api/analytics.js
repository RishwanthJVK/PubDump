import { apiGet } from "./client";

export function fetchSummary() {
  return apiGet("/analytics/summary");
}

export function fetchTopCited() {
  return apiGet("/analytics/top-cited");
}

export function fetchAuthorImpact() {
  return apiGet("/analytics/author-impact");
}

export function fetchCollaborations() {
  return apiGet("/analytics/institution-collaborations");
}

export function fetchTrendingKeywords() {
  return apiGet("/analytics/keyword-trends");
}

export function fetchPublicationsPerYear() {
  return apiGet("/analytics/publications-per-year");
}

export function fetchHIndex() {
  return apiGet("/analytics/h-index");
}

export function fetchCitationCount(publicationId) {
  return apiGet(`/analytics/citation-count/${publicationId}`);
}

export function fetchTopAuthorsProcedure(limit = 5) {
  return apiGet("/analytics/top-authors-procedure", { limit });
}

export function fetchCoauthors(authorId) {
  return apiGet(`/analytics/coauthors/${authorId}`);
}
