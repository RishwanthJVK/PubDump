import { apiGet, apiPost, apiDelete, apiPut } from "./client";

export function fetchAuthors(params) {
  return apiGet("/authors", params);
}

export function fetchAuthorById(authorId) {
  return apiGet(`/authors/${authorId}`);
}

export function createAuthor(payload) {
  return apiPost("/authors", payload);
}

export function deleteAuthor(authorId) {
  return apiDelete(`/authors/${authorId}`);
}

export function updateAuthor(authorId, payload) {
  return apiPut(`/authors/${authorId}`, payload);
}
