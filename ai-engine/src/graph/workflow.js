import { END, START, StateGraph } from "@langchain/langgraph";
import {
  intakeRouterNode,
  memoryContextNode,
  ragKnowledgeNode,
  responseSynthesizerNode,
  safetyGuardrailNode,
  toolExecutorNode,
  visionAnalysisNode,
} from "./nodes.js";
import { MediVoiceGraphState } from "./state.js";

function routeAfterMemory(state) {
  return state.hasVisualAttachment ? "vision_analysis_node" : "rag_knowledge_node";
}

export function buildMediVoiceWorkflow() {
  const workflow = new StateGraph(MediVoiceGraphState)
    .addNode("intake_router", intakeRouterNode)
    .addNode("memory_context_node", memoryContextNode)
    .addNode("vision_analysis_node", visionAnalysisNode)
    .addNode("rag_knowledge_node", ragKnowledgeNode)
    .addNode("tool_executor_node", toolExecutorNode)
    .addNode("safety_guardrail_node", safetyGuardrailNode)
    .addNode("response_synthesizer_node", responseSynthesizerNode)
    .addEdge(START, "intake_router")
    .addEdge("intake_router", "memory_context_node")
    .addConditionalEdges("memory_context_node", routeAfterMemory, {
      vision_analysis_node: "vision_analysis_node",
      rag_knowledge_node: "rag_knowledge_node",
    })
    .addEdge("vision_analysis_node", "rag_knowledge_node")
    .addEdge("rag_knowledge_node", "tool_executor_node")
    .addEdge("tool_executor_node", "safety_guardrail_node")
    .addEdge("safety_guardrail_node", "response_synthesizer_node")
    .addEdge("response_synthesizer_node", END);

  return workflow.compile();
}

export const compiledWorkflow = buildMediVoiceWorkflow();

export async function runAgentTurn({
  message,
  modality = "text",
  language = "English (US)",
  sessionId = "",
  profileContext = {},
  visualAttachment = null,
}) {
  const result = await compiledWorkflow.invoke({
    message,
    modality,
    language,
    sessionId,
    profileContext,
    visualAttachment,
  });
  return result.finalResponse;
}
