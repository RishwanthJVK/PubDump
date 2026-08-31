import { apiGet } from "./client";

export function fetchInstitutions() {
  return apiGet("/reference/institutions");
}

export function fetchKeywords() {
  return apiGet("/reference/keywords");
}
