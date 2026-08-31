import { apiGet, apiPost, apiDelete } from "./client";

export function fetchPublications(params) {
  return apiGet("/publications", params);
}

export function fetchMyPublications(authorId) {
  return apiGet("/publications/my", { authorId });
}

export function fetchPublicationById(publicationId) {
  return apiGet(`/publications/${publicationId}`);
}

export function createPublication(payload, authorId) {
  const url = authorId ? `/publications?authorId=${authorId}` : "/publications";
  return apiPost(url, payload);
}

export function fetchCitations() {
  return apiGet("/citations");
}

export function deletePublication(publicationId) {
  return apiDelete(`/publications/${publicationId}`);
}
