import { WebSocketServer } from "ws";
import { FamilyProfile, User } from "../models/index.js";
import {
  callAiEngine,
  executePersistedAgentTurn,
} from "../services/aiAgentService.js";
import { verifyAccessToken } from "../utils/jwt.js";

async function authenticateSocketRequest(req, searchParams) {
  const header = req.headers.authorization || "";
  const bearerToken = header.startsWith("Bearer ") ? header.slice(7) : "";
  const token = searchParams.get("token") || bearerToken;
  if (!token) throw new Error("Missing JWT token");

  const decoded = verifyAccessToken(token);
  const user = await User.findById(decoded.sub);
  if (!user) throw new Error("Account not found");

  const requestedProfileId =
    searchParams.get("profileId") ||
    req.headers["x-profile-id"] ||
    user.defaultProfileId;

  let profile = null;
  if (requestedProfileId) {
    profile = await FamilyProfile.findOne({
      _id: requestedProfileId,
      ownerId: user._id,
    });
  }
  if (!profile) {
    profile =
      (await FamilyProfile.findOne({ ownerId: user._id, isDefault: true })) ||
      (await FamilyProfile.findOne({ ownerId: user._id }).sort({ createdAt: 1 }));
  }
  if (!profile) throw new Error("No active FamilyProfile found");

  return { user, profile };
}

function sendJson(ws, payload) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export function createVoiceStreamWss() {
  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", async (ws, req, searchParams) => {
    let auth;
    try {
      auth = await authenticateSocketRequest(req, searchParams);
    } catch (err) {
      sendJson(ws, { type: "error", error: err.message });
      ws.close(4001, "Unauthorized");
      return;
    }

    const sessionState = {
      conversationId: searchParams.get("conversationId") || null,
      language: auth.user.settings?.preferences?.voiceLanguage || "English (US)",
      voiceSpeed: auth.user.settings?.preferences?.voiceSpeed || "1.0x",
      audioChunks: [],
      transcriptHints: [],
    };

    sendJson(ws, {
      type: "session_ready",
      profileName: auth.profile.fullName,
      language: sessionState.language,
      voiceSpeed: sessionState.voiceSpeed,
    });

    ws.on("message", async (raw) => {
      let msg;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        sendJson(ws, { type: "error", error: "Invalid JSON frame" });
        return;
      }

      if (msg.type === "ping") {
        sendJson(ws, { type: "pong" });
        return;
      }

      if (msg.type === "start") {
        if (msg.conversationId) sessionState.conversationId = msg.conversationId;
        if (msg.language) sessionState.language = msg.language;
        sessionState.audioChunks = [];
        sessionState.transcriptHints = [];
        sendJson(ws, {
          type: "turn_started",
          conversationId: sessionState.conversationId,
        });
        return;
      }

      if (msg.type === "audio_chunk") {
        if (msg.chunkBase64) {
          sessionState.audioChunks.push(Buffer.from(msg.chunkBase64, "base64"));
        }
        if (msg.transcriptHint) {
          sessionState.transcriptHints.push(String(msg.transcriptHint).trim());
        }
        sendJson(ws, {
          type: "stt_partial",
          transcript: sessionState.transcriptHints.join(" ").trim(),
          chunksReceived: sessionState.audioChunks.length,
        });
        return;
      }

      if (msg.type === "end_turn" || msg.type === "text_turn") {
        try {
          const combinedAudio = Buffer.concat(sessionState.audioChunks);
          const hint =
            String(msg.text || msg.transcriptHint || "").trim() ||
            sessionState.transcriptHints.join(" ").trim();

          sessionState.audioChunks = [];
          sessionState.transcriptHints = [];
          if (msg.language) sessionState.language = msg.language;

          // 1. Streaming STT via AI Engine
          const stt = await callAiEngine("/voice/stt", {
            audioBase64: combinedAudio.length
              ? combinedAudio.toString("base64")
              : "",
            mimeType: msg.mimeType || "audio/webm",
            transcriptHint: hint,
            language: sessionState.language,
          });

          const finalTranscript = stt.transcript;
          sendJson(ws, {
            type: "stt_final",
            transcript: finalTranscript,
            confidence: stt.confidence,
            provider: stt.provider,
          });

          // 2. 7-Node LangGraph + MongoDB Context + Persistence
          const agentResponse = await executePersistedAgentTurn({
            user: auth.user,
            familyProfile: auth.profile,
            message: finalTranscript,
            modality: "voice",
            language: sessionState.language,
            conversationId: sessionState.conversationId,
            visualCheckId: msg.visualCheckId || null,
          });
          sessionState.conversationId = String(agentResponse.conversationId);

          sendJson(ws, {
            type: "agent_response",
            ...agentResponse,
          });

          // 3. TTS Synthesis via AI Engine
          const tts = await callAiEngine("/voice/tts", {
            text: agentResponse.replyText,
            voiceSpeed: sessionState.voiceSpeed,
            language: sessionState.language,
            format: msg.ttsFormat || "wav",
          });

          sendJson(ws, {
            type: "tts_audio",
            audioBase64: tts.audioBase64,
            mimeType: tts.mimeType,
            durationMs: tts.durationMs,
            sampleRate: tts.sampleRate,
            provider: tts.provider,
          });

          sendJson(ws, {
            type: "turn_complete",
            conversationId: sessionState.conversationId,
          });
        } catch (err) {
          sendJson(ws, {
            type: "error",
            error: err.message || "Voice turn processing failed",
          });
        }
      }
    });
  });

  return wss;
}
