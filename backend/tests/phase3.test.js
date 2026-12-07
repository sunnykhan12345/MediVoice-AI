import assert from "node:assert/strict";
import test from "node:test";
import { createAiApp } from "../../ai-engine/src/app.js";
import { ingestKnowledgeBase } from "../../ai-engine/src/rag/ingest.js";
import { createApp } from "../src/app.js";
import { configureCloudinary } from "../src/config/cloudinary.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { env, hasMongoConfig } from "../src/config/environment.js";
import {
  Allergy,
  Conversation,
  FamilyProfile,
  Medication,
  User,
  VisualCheck,
} from "../src/models/index.js";

let aiServer;
let backendServer;
let backendUrl;
let mongoConnected = false;

test.before(async () => {
  configureCloudinary();
  ingestKnowledgeBase({ persist: false });

  const aiApp = createAiApp();
  await new Promise((resolve) => {
    aiServer = aiApp.listen(0, () => {
      const { port } = aiServer.address();
      env.aiEngineUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  if (hasMongoConfig()) {
    await connectDatabase();
    mongoConnected = true;
  }

  const backendApp = createApp();
  await new Promise((resolve) => {
    backendServer = backendApp.listen(0, () => {
      const { port } = backendServer.address();
      backendUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (backendServer) await new Promise((resolve) => backendServer.close(resolve));
  if (aiServer) await new Promise((resolve) => aiServer.close(resolve));
  if (mongoConnected) await disconnectDatabase();
});

test("End-to-end Backend -> AI Engine (POST /v1/ai/agent/turn, /v1/ai/visual-check/analyze, /v1/knowledge)", async (t) => {
  if (!mongoConnected) {
    t.skip("MONGO_URI not configured");
    return;
  }

  const testEmail = `phase3_test_${Date.now()}@medivoice.local`;
  let userId = null;

  try {
    const regRes = await fetch(`${backendUrl}/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Maya Patel",
        email: testEmail,
        password: "StrongPassword123!",
      }),
    });
    assert.equal(regRes.status, 201);
    const { token, user } = await regRes.json();
    userId = user._id;

    const jsonHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // Seed clinical context in MongoDB Atlas
    await fetch(`${backendUrl}/v1/allergies`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        allergen: "Pollen",
        category: "environmental",
        severity: "moderate",
      }),
    });
    await fetch(`${backendUrl}/v1/medications`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ name: "Cetirizine 10mg", dosage: "1 tab" }),
    });

    // 1. Upload Visual Check & analyze via POST /v1/ai/visual-check/analyze
    const samplePng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );
    const visualForm = new FormData();
    visualForm.append("title", "Forearm Patch");
    visualForm.append("bodyArea", "Left Forearm");
    visualForm.append(
      "file",
      new Blob([samplePng], { type: "image/png" }),
      "patch.png"
    );
    const vcUpload = await fetch(`${backendUrl}/v1/ai/visual-check/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: visualForm,
    });
    assert.equal(vcUpload.status, 201);
    const vcId = (await vcUpload.json()).item._id;

    const vcAnalyze = await fetch(`${backendUrl}/v1/ai/visual-check/analyze`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        visualCheckId: vcId,
        notes: "Mild redness after switching to scented laundry detergent",
      }),
    });
    assert.equal(vcAnalyze.status, 200);
    const analyzedBody = await vcAnalyze.json();
    assert.equal(analyzedBody.status, "analyzed");
    assert.ok(analyzedBody.graphTrace.includes("vision_analysis_node"));

    // 2. Multimodal agent turn referencing persisted VisualCheck + MongoDB context
    const turnRes = await fetch(`${backendUrl}/v1/ai/agent/turn`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        message: "I also have a mild dry cough in the evening with this forearm redness.",
        modality: "voice",
        visualCheckId: vcId,
      }),
    });
    assert.equal(turnRes.status, 200);
    const turnBody = await turnRes.json();
    assert.ok(turnBody.conversationId);
    assert.ok(turnBody.citations.length > 0);
    assert.ok(turnBody.contextUpdates.allergiesChecked.includes("Pollen"));

    // 3. Verify Conversation persisted & Knowledge endpoints work
    const convRes = await fetch(`${backendUrl}/v1/ai/conversations`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(convRes.status, 200);
    assert.equal((await convRes.json()).count, 1);

    const knowledgeSearch = await fetch(
      `${backendUrl}/v1/knowledge/search?q=hemoglobin%20a1c`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    assert.equal(knowledgeSearch.status, 200);
    assert.equal(
      (await knowledgeSearch.json()).hits[0].articleId,
      "understanding-a1c-metabolic-labs"
    );

    // Cleanup VisualCheck from Cloudinary
    await fetch(`${backendUrl}/v1/ai/visual-check/${vcId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  } finally {
    if (userId) {
      await Promise.all([
        Conversation.deleteMany({ ownerId: userId }),
        VisualCheck.deleteMany({ ownerId: userId }),
        Allergy.deleteMany({ ownerId: userId }),
        Medication.deleteMany({ ownerId: userId }),
        FamilyProfile.deleteMany({ ownerId: userId }),
        User.findByIdAndDelete(userId),
      ]);
    }
  }
});
