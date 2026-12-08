import { Annotation } from "@langchain/langgraph";

export const MediVoiceGraphState = Annotation.Root({
  message: Annotation({ reducer: (_a, b) => b, default: () => "" }),
  modality: Annotation({ reducer: (_a, b) => b, default: () => "text" }),
  language: Annotation({ reducer: (_a, b) => b, default: () => "English (US)" }),
  sessionId: Annotation({ reducer: (_a, b) => b, default: () => "" }),
  profileContext: Annotation({ reducer: (_a, b) => b, default: () => ({}) }),
  visualAttachment: Annotation({ reducer: (_a, b) => b, default: () => null }),

  // Populated across the 7 nodes
  intent: Annotation({ reducer: (_a, b) => b, default: () => "general_guidance" }),
  hasVisualAttachment: Annotation({ reducer: (_a, b) => b, default: () => false }),
  contextSummary: Annotation({ reducer: (_a, b) => b, default: () => ({}) }),
  visualObservation: Annotation({ reducer: (_a, b) => b, default: () => null }),
  ragHits: Annotation({ reducer: (_a, b) => b, default: () => [] }),
  toolOutputs: Annotation({ reducer: (_a, b) => b, default: () => [] }),
  safetyAssessment: Annotation({
    reducer: (_a, b) => b,
    default: () => ({ redFlag: false, emergencyLevel: "none", banner: null }),
  }),
  finalResponse: Annotation({ reducer: (_a, b) => b, default: () => null }),
  executedNodes: Annotation({
    reducer: (prev, next) => [...(prev || []), ...(next || [])],
    default: () => [],
  }),
});
