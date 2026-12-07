import { vectorStore } from "../rag/vectorStore.js";

/**
 * Four scoped MCP-style tool servers invoked by LangGraph's tool_executor_node.
 */
export const mcpToolServers = {
  "medivoice-chart-mcp": {
    name: "medivoice-chart-mcp",
    execute({ profileContext = {} }) {
      const medications = profileContext.medications || [];
      const allergies = profileContext.allergies || [];
      const labs = profileContext.labs || [];
      return {
        server: "medivoice-chart-mcp",
        summary: {
          activeMedicationsCount: medications.length,
          allergies: allergies.map((a) => (typeof a === "string" ? a : a.allergen)),
          recentLabsCount: labs.length,
        },
      };
    },
  },

  "medivoice-actions-mcp": {
    name: "medivoice-actions-mcp",
    execute({ intent, message }) {
      const lower = String(message || "").toLowerCase();
      const suggestedActions = [];

      if (intent === "symptom_checkin" || /cough|rash|fever|pain|symptom/.test(lower)) {
        suggestedActions.push({
          type: "symptom_checkin",
          label: "Save Symptom Check-In",
          route: "/healthcare/symptoms",
        });
      }
      if (/detergent|hydration|water|sleep|humidifier/.test(lower)) {
        suggestedActions.push({
          type: "daily_care_log",
          label: "Update Daily Care Log",
          route: "/healthcare/daily-care",
        });
      }
      if (/refill|cetirizine|medication|pill/.test(lower)) {
        suggestedActions.push({
          type: "medication_check",
          label: "Open Medication Tracker",
          route: "/healthcare/medications",
        });
      }
      if (!suggestedActions.length) {
        suggestedActions.push({
          type: "visit_summary",
          label: "Open Visit Summary",
          route: "/assistant/summary",
        });
      }

      return { server: "medivoice-actions-mcp", suggestedActions };
    },
  },

  "medivoice-visits-mcp": {
    name: "medivoice-visits-mcp",
    execute({ message, visualObservation }) {
      const lower = String(message || "").toLowerCase();
      const questions = [];

      if (/rash|skin|redness|detergent|forearm/.test(lower) || visualObservation) {
        questions.push(
          "Could a recent detergent or skincare product trigger localized skin redness?"
        );
      }
      if (/cough|throat|night|evening|airway/.test(lower)) {
        questions.push(
          "Would bedroom humidity adjustments or allergy evaluation help evening dry cough?"
        );
      }
      if (/a1c|lab|blood|glucose|vitamin/.test(lower)) {
        questions.push(
          "How do my current lab trends compare with my baseline reference targets?"
        );
      }
      if (!questions.length) {
        questions.push(
          "What symptom changes or timeline details should we track before my next check-in?"
        );
      }

      return { server: "medivoice-visits-mcp", recommendedQuestions: questions };
    },
  },

  "medivoice-knowledge-mcp": {
    name: "medivoice-knowledge-mcp",
    execute({ query, topK = 3 }) {
      const hits = vectorStore.search(query, topK);
      return {
        server: "medivoice-knowledge-mcp",
        citations: hits.map((h) => ({
          articleId: h.articleId,
          title: h.title,
          section: h.section,
          reviewedBy: h.reviewedBy,
          score: h.score,
        })),
      };
    },
  },
};

export function runMcpTools(toolNames, payload) {
  return toolNames
    .filter((name) => Boolean(mcpToolServers[name]))
    .map((name) => mcpToolServers[name].execute(payload));
}
