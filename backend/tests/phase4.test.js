import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { WebSocket } from "ws";
import { createAiApp } from "../../ai-engine/src/app.js";
import { ingestKnowledgeBase } from "../../ai-engine/src/rag/ingest.js";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { env, hasMongoConfig } from "../src/config/environment.js";
import {
  Appointment,
  Conversation,
  FamilyProfile,
  TelehealthSession,
  User,
} from "../src/models/index.js";
import { attachSocketServers } from "../src/sockets/index.js";

let aiServer;
let backendHttpServer;
let backendUrl;
let wsBaseUrl;
let mongoConnected = false;

test.before(async () => {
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

  const app = createApp();
  backendHttpServer = http.createServer(app);
  attachSocketServers(backendHttpServer);
  await new Promise((resolve) => {
    backendHttpServer.listen(0, () => {
      const { port } = backendHttpServer.address();
      backendUrl = `http://127.0.0.1:${port}`;
      wsBaseUrl = `ws://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (backendHttpServer) {
    await new Promise((resolve) => backendHttpServer.close(resolve));
  }
  if (aiServer) {
    await new Promise((resolve) => aiServer.close(resolve));
  }
  if (mongoConnected) {
    await disconnectDatabase();
  }
});

test("WS /v1/ai/voice/stream closes unauthenticated socket with 4001", async () => {
  const closeCode = await new Promise((resolve) => {
    const ws = new WebSocket(`${wsBaseUrl}/v1/ai/voice/stream`);
    ws.on("close", (code) => resolve(code));
  });
  assert.equal(closeCode, 4001);
});

test("Full Phase 4 WS /v1/ai/voice/stream (STT -> LangGraph -> TTS) and Telehealth WebRTC token + signaling", async (t) => {
  if (!mongoConnected) {
    t.skip("MONGO_URI not configured");
    return;
  }

  const testEmail = `phase4_test_${Date.now()}@medivoice.local`;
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

    // 1. Test streaming voice turn over WS /v1/ai/voice/stream
    const receivedEvents = [];
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(`${wsBaseUrl}/v1/ai/voice/stream?token=${token}`);
      const timer = setTimeout(() => {
        ws.close();
        reject(new Error("Voice WebSocket test timed out"));
      }, 10000);

      ws.on("message", (raw) => {
        const frame = JSON.parse(String(raw));
        receivedEvents.push(frame);

        if (frame.type === "session_ready") {
          ws.send(JSON.stringify({ type: "start" }));
        } else if (frame.type === "turn_started") {
          ws.send(
            JSON.stringify({
              type: "audio_chunk",
              chunkBase64: Buffer.from("audio-bytes-1").toString("base64"),
              transcriptHint: "I have an evening dry cough",
            })
          );
        } else if (frame.type === "stt_partial") {
          ws.send(
            JSON.stringify({
              type: "end_turn",
              transcriptHint: "I have an evening dry cough and dry indoor air.",
            })
          );
        } else if (frame.type === "turn_complete") {
          clearTimeout(timer);
          ws.close();
          resolve();
        } else if (frame.type === "error") {
          clearTimeout(timer);
          ws.close();
          reject(new Error(frame.error));
        }
      });

      ws.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    const eventTypes = receivedEvents.map((e) => e.type);
    assert.ok(eventTypes.includes("stt_partial"));
    assert.ok(eventTypes.includes("stt_final"));
    assert.ok(eventTypes.includes("agent_response"));
    assert.ok(eventTypes.includes("tts_audio"));
    assert.ok(eventTypes.includes("turn_complete"));

    const ttsFrame = receivedEvents.find((e) => e.type === "tts_audio");
    const wavHeader = Buffer.from(ttsFrame.audioBase64, "base64")
      .subarray(0, 4)
      .toString("ascii");
    assert.equal(wavHeader, "RIFF");

    const convRes = await fetch(`${backendUrl}/v1/ai/conversations`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal((await convRes.json()).count, 1);

    // 2. Test Telehealth WebRTC Room Token + Signaling Relay
    const jsonHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    const apptRes = await fetch(`${backendUrl}/v1/appointments`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        providerName: "Dr. Elena Brooks",
        specialty: "Primary Care",
        visitType: "telehealth",
        scheduledAt: "2026-12-10T10:30:00Z",
      }),
    });
    assert.equal(apptRes.status, 201);
    const visitId = (await apptRes.json()).item._id;

    const patientTokenRes = await fetch(
      `${backendUrl}/v1/telehealth/${visitId}/token`,
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ role: "patient" }),
      }
    );
    assert.equal(patientTokenRes.status, 201);
    const patientTokenData = await patientTokenRes.json();
    assert.ok(patientTokenData.token);
    assert.equal(patientTokenData.roomId, `mv-visit-${visitId}`);

    const clinicianTokenRes = await fetch(
      `${backendUrl}/v1/telehealth/${visitId}/token`,
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ role: "clinician" }),
      }
    );
    const clinicianTokenData = await clinicianTokenRes.json();

    // Relay WebRTC offer from patient -> clinician over /v1/telehealth/signal
    const relayedOffer = await new Promise((resolve, reject) => {
      const wsPatient = new WebSocket(
        `${wsBaseUrl}${patientTokenData.signalingPath}`
      );
      const wsClinician = new WebSocket(
        `${wsBaseUrl}${clinicianTokenData.signalingPath}`
      );
      let patientReady = false;
      let clinicianReady = false;

      const trySendOffer = () => {
        if (patientReady && clinicianReady) {
          wsPatient.send(
            JSON.stringify({ type: "offer", sdp: "v=0-mock-webrtc-sdp" })
          );
        }
      };

      wsPatient.on("message", (raw) => {
        const msg = JSON.parse(String(raw));
        if (msg.type === "room_joined") {
          patientReady = true;
          trySendOffer();
        }
      });

      wsClinician.on("message", (raw) => {
        const msg = JSON.parse(String(raw));
        if (msg.type === "room_joined") {
          clinicianReady = true;
          trySendOffer();
        } else if (msg.type === "offer") {
          wsPatient.close();
          wsClinician.close();
          resolve(msg);
        }
      });

      wsPatient.on("error", reject);
      wsClinician.on("error", reject);
    });

    assert.equal(relayedOffer.sdp, "v=0-mock-webrtc-sdp");
    assert.equal(relayedOffer.fromRole, "patient");

    const endRes = await fetch(`${backendUrl}/v1/telehealth/${visitId}/end`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ notes: "Completed telehealth check-in." }),
    });
    assert.equal(endRes.status, 200);
    assert.equal((await endRes.json()).session.status, "ended");
  } finally {
    if (userId) {
      await Promise.all([
        TelehealthSession.deleteMany({ ownerId: userId }),
        Appointment.deleteMany({ ownerId: userId }),
        Conversation.deleteMany({ ownerId: userId }),
        FamilyProfile.deleteMany({ ownerId: userId }),
        User.findByIdAndDelete(userId),
      ]);
    }
  }
});
