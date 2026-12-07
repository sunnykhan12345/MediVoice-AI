import { apiRequest } from "./apiClient";

export const authService = {
  register(payload) {
    return apiRequest("/auth/register", { method: "POST", body: payload });
  },
  login(payload) {
    return apiRequest("/auth/login", { method: "POST", body: payload });
  },
  logout() {
    return apiRequest("/auth/logout", { method: "POST" });
  },
  getMe(token) {
    return apiRequest("/auth/me", token ? { token } : {});
  },
  saveOnboardingPreferences(payload) {
    return apiRequest("/onboarding/preferences", {
      method: "PUT",
      body: payload,
    });
  },
};
