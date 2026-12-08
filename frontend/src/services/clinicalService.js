import {
  API_BASE_URL,
  apiRequest,
  getStoredProfileId,
  getStoredToken,
} from "./apiClient";

function createCrudClient(basePath) {
  return {
    list(params = {}) {
      const qs = new URLSearchParams(params).toString();
      return apiRequest(qs ? `${basePath}?${qs}` : basePath);
    },
    getById(id) {
      return apiRequest(`${basePath}/${id}`);
    },
    create(payload) {
      return apiRequest(basePath, { method: "POST", body: payload });
    },
    update(id, payload) {
      return apiRequest(`${basePath}/${id}`, { method: "PATCH", body: payload });
    },
    remove(id) {
      return apiRequest(`${basePath}/${id}`, { method: "DELETE" });
    },
  };
}

export const clinicalService = {
  medications: {
    ...createCrudClient("/medications"),
    toggleLog(id, takenToday) {
      return apiRequest(`/medications/${id}/log`, {
        method: "PATCH",
        body: { takenToday },
      });
    },
  },
  labs: createCrudClient("/labs/results"),
  allergies: createCrudClient("/allergies"),
  immunizations: createCrudClient("/immunizations"),
  appointments: {
    ...createCrudClient("/appointments"),
    submitIntake(id, payload) {
      return apiRequest(`/appointments/${id}/intake`, {
        method: "PUT",
        body: payload,
      });
    },
  },
  visits: {
    ...createCrudClient("/visits"),
    updateQuestions(visitId, questions) {
      return apiRequest(`/visits/${visitId}/questions`, {
        method: "PATCH",
        body: { questions },
      });
    },
    createShareLink(visitId, payload = {}) {
      return apiRequest(`/visits/${visitId}/share-links`, {
        method: "POST",
        body: payload,
      });
    },
    revokeShareLink(visitId, linkId) {
      return apiRequest(`/visits/${visitId}/share-links/${linkId}`, {
        method: "DELETE",
      });
    },
  },
  telehealth: {
    createToken(visitId, role = "patient") {
      return apiRequest(`/telehealth/${visitId}/token`, {
        method: "POST",
        body: { role },
      });
    },
    getSession(visitId) {
      return apiRequest(`/telehealth/${visitId}/session`);
    },
    endSession(visitId, notes) {
      return apiRequest(`/telehealth/${visitId}/end`, {
        method: "POST",
        body: notes !== undefined ? { notes } : {},
      });
    },
  },
  visualChecks: {
    list() {
      return apiRequest("/ai/visual-check");
    },
    upload(file, metadata = {}) {
      const formData = new FormData();
      formData.append("file", file);
      for (const [key, value] of Object.entries(metadata)) {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      }
      return apiRequest("/ai/visual-check/upload", {
        method: "POST",
        body: formData,
        isMultipart: true,
      });
    },
    analyze(payload) {
      return apiRequest("/ai/visual-check/analyze", {
        method: "POST",
        body: payload,
      });
    },
    async downloadImageBlob(id) {
      const token = getStoredToken();
      const profileId = getStoredProfileId();
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (profileId) headers["X-Profile-Id"] = profileId;
      const res = await fetch(`${API_BASE_URL}/ai/visual-check/${id}/image`, {
        headers,
      });
      if (!res.ok) throw new Error("Failed to load decrypted image");
      return res.blob();
    },
    remove(id) {
      return apiRequest(`/ai/visual-check/${id}`, { method: "DELETE" });
    },
  },
  documents: {
    list() {
      return apiRequest("/documents");
    },
    upload(file, metadata = {}) {
      const formData = new FormData();
      formData.append("file", file);
      for (const [key, value] of Object.entries(metadata)) {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      }
      return apiRequest("/documents/upload", {
        method: "POST",
        body: formData,
        isMultipart: true,
      });
    },
    async downloadBlob(id) {
      const token = getStoredToken();
      const profileId = getStoredProfileId();
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (profileId) headers["X-Profile-Id"] = profileId;
      const res = await fetch(`${API_BASE_URL}/documents/${id}/download`, {
        headers,
      });
      if (!res.ok) throw new Error("Failed to download decrypted document");
      return res.blob();
    },
    remove(id) {
      return apiRequest(`/documents/${id}`, { method: "DELETE" });
    },
  },
};
