import { apiPost } from "./client";

export async function login(username, password) {
  const result = await apiPost("/auth/login", { username, password });
  if (result.token) {
    localStorage.setItem("token", result.token);
    const user = { username: result.username, role: result.role, authorId: result.authorId };
    localStorage.setItem("user", JSON.stringify(user));
  }
  return result;
}

export async function signup(signupData) {
  const result = await apiPost("/auth/signup", signupData);
  if (result.token) {
    localStorage.setItem("token", result.token);
    const user = { username: result.username, role: result.role, authorId: result.authorId };
    localStorage.setItem("user", JSON.stringify(user));
  }
  return result;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getCurrentUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}
