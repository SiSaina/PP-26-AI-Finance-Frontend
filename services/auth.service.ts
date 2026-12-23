/** Auth API operations. */
import { request } from "./api-client.ts";
import type { LoginRequest, LoginResponse, RegisterRequest, UserResponse } from "@/models/api";
import { extractionKey, sessionKey } from "./session.service.ts";

export const authService = {
  register: (user: RegisterRequest) => request<UserResponse>("/api/auth/register", "POST", user),
  async login(credentials: LoginRequest) {
    const { data } = await request<LoginResponse>("/api/auth/login", "POST", credentials);
    if (!data.accessToken) throw new Error("The server returned no access token.");
    sessionStorage.removeItem(extractionKey);
    sessionStorage.setItem(sessionKey, data.accessToken);
  },
  me: () => request<UserResponse>("/api/auth/me"),
};
