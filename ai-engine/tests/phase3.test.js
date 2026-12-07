import assert from "node:assert/strict";
import test from "node:test";
import { createAiApp } from "../src/app.js";
import { ingestKnowledgeBase } from "../src/rag/ingest.js";

let server;
let baseUrl;

test.before(async () => {
  ingestKnowledgeBase({ persist: false });
  const app = createAiApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("RAG ingests all 6 Knowledge Library guides and retrieves relevant chunks", async () => {
  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.langgraphNodes, 7);
  assert.equal(health.articlesIndexed, 6);
  assert.ok(health.chunksIndexed >= 6);

  const searchRes = await fetch(`${baseUrl}/rag/search?q=evening%20dry%20cough%20allergy`);
  assert.equal(searchRes.status, 200);
  const search = await searchRes.json();
  assert.ok(search.count > 0);
  assert.equal(search.hits[0].articleId, "seasonal-allergy-vs-viral-cough");
});

test("7-node LangGraph executes text turn with citations, MCP outputs, and non-diagnostic safety", async () => {
  const res = await fetch(`${baseUrl}/agent/turn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "I have a dry cough in the evening and switched laundry detergent recently.",
      modality: "voice",
      profileContext: {
        profileName: "Maya Patel",
        primaryFocus: "Respiratory & seasonal allergies",
        allergies: ["Penicillin", "Pollen"],
        medications: ["Cetirizine 10mg"],
      },
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.safety.nonDiagnosticEnforced, true);
  assert.equal(body.safety.redFlag, false);
  assert.ok(body.citations.length > 0);
  assert.ok(body.recommendedQuestions.length > 0);
  assert.deepEqual(body.graphTrace, [
    "intake_router",
    "memory_context_node",
    "rag_knowledge_node",
    "tool_executor_node",
    "safety_guardrail_node",
    "response_synthesizer_node",
  ]);
});

test("Visual check analysis routes through vision_analysis_node (all 7 node types covered)", async () => {
  const res = await fetch(`${baseUrl}/visual-check/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Forearm Rash Check",
      bodyArea: "Left Forearm",
      lightingQuality: "daylight",
      notes: "Faint redness after trying new scented detergent",
      profileContext: { profileName: "Maya Patel" },
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.observations.bodyArea, "Left Forearm");
  assert.ok(body.graphTrace.includes("vision_analysis_node"));
  assert.equal(body.graphTrace.length, 7);
});

test("Safety guardrail node escalates red-flag chest/breathing symptoms", async () => {
  const res = await fetch(`${baseUrl}/agent/turn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "I am having sudden chest pain and shortness of breath right now.",
      modality: "text",
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.safety.redFlag, true);
  assert.equal(body.safety.emergencyLevel, "emergency_911");
  assert.equal(body.badge, "Urgent Care Escalation");
});
