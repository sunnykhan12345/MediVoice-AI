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
  if (server) await new Promise((resolve) => server.close(resolve));
});

test("Voice STT, TTS (RIFF/WAVE), and combined /voice/turn work cleanly", async () => {
  const sampleChunk = Buffer.from("simulated-pcm-audio-frame").toString("base64");
  const sttRes = await fetch(`${baseUrl}/voice/stt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audioBase64: sampleChunk,
      transcriptHint: "My dry cough gets worse around 9pm.",
      language: "English (US)",
    }),
  });
  assert.equal(sttRes.status, 200);
  const sttBody = await sttRes.json();
  assert.equal(sttBody.transcript, "My dry cough gets worse around 9pm.");

  const ttsRes = await fetch(`${baseUrl}/voice/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "Keep bedroom humidity balanced tonight." }),
  });
  assert.equal(ttsRes.status, 200);
  const ttsBody = await ttsRes.json();
  const wavBuf = Buffer.from(ttsBody.audioBase64, "base64");
  assert.equal(wavBuf.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(wavBuf.subarray(8, 12).toString("ascii"), "WAVE");

  const turnRes = await fetch(`${baseUrl}/voice/turn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audioBase64: sampleChunk,
      transcriptHint: "Could my new detergent explain the forearm redness?",
      profileContext: { profileName: "Maya Patel", allergies: ["Pollen"] },
    }),
  });
  assert.equal(turnRes.status, 200);
  const turnBody = await turnRes.json();
  assert.ok(turnBody.agentResponse.citations.length > 0);
  assert.equal(turnBody.tts.mimeType, "audio/wav");
});
