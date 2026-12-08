import {
  apiRequest,
  getStoredProfileId,
  getStoredToken,
  WS_BASE_URL,
} from "./apiClient";

export const aiService = {
  sendAgentTurn(payload) {
    return apiRequest("/ai/agent/turn", { method: "POST", body: payload });
  },
  synthesizeSpeech(payload) {
    return apiRequest("/ai/voice/speak", { method: "POST", body: payload });
  },
  listConversations() {
    return apiRequest("/ai/conversations");
  },
  getConversation(id) {
    return apiRequest(`/ai/conversations/${id}`);
  },
  listKnowledgeArticles() {
    return apiRequest("/knowledge/articles");
  },
  searchKnowledge(query, topK = 5) {
    return apiRequest(
      `/knowledge/search?q=${encodeURIComponent(query)}&topK=${topK}`
    );
  },
  connectVoiceStream({ conversationId } = {}) {
    const token = getStoredToken();
    const profileId = getStoredProfileId();
    const params = new URLSearchParams();
    if (token) params.set("token", token);
    if (profileId) params.set("profileId", profileId);
    if (conversationId) params.set("conversationId", conversationId);
    return new WebSocket(`${WS_BASE_URL}/ai/voice/stream?${params.toString()}`);
  },
};
