import { apiRequest } from "./apiClient";

export const settingsService = {
  getSettings() {
    return apiRequest("/me/settings");
  },
  updateSettings(payload) {
    return apiRequest("/me/settings", { method: "PUT", body: payload });
  },
  uploadAvatar(file) {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest("/me/avatar", {
      method: "POST",
      body: formData,
      isMultipart: true,
    });
  },
  listProfiles() {
    return apiRequest("/family/profiles");
  },
  getActiveProfile() {
    return apiRequest("/family/profiles/active");
  },
  createProfile(payload) {
    return apiRequest("/family/profiles", { method: "POST", body: payload });
  },
  updateProfile(id, payload) {
    return apiRequest(`/family/profiles/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteProfile(id) {
    return apiRequest(`/family/profiles/${id}`, { method: "DELETE" });
  },
};
