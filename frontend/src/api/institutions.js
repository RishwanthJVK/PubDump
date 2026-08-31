import { apiGet, apiPost } from "./client";

export async function fetchInstitutions() {
  return await apiGet("/institutions");
}

export async function createInstitution(name, countryCode) {
  return await apiPost("/institutions", { institutionName: name, countryCode });
}
