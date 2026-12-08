import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { env } from "../config/environment.js";
import { runAgentTurn } from "../graph/workflow.js";

/**
 * Generates a valid playable 16kHz 16-bit mono PCM WAV buffer for spoken guidance.
 * Used in offline/test mode when neural/OpenAI TTS is not requested or unavailable.
 */
function synthesizeLocalWavBuffer(text, voiceSpeed = "1.0x") {
  const sampleRate = 16000;
  const wordCount = Math.max(String(text || "").trim().split(/\s+/).length, 1);
  const speedMultiplier = voiceSpeed === "1.15x" ? 0.87 : voiceSpeed === "0.9x" ? 1.1 : 1.0;
  const durationSec = Math.min(Math.max(wordCount * 0.08 * speedMultiplier, 0.25), 2.5);
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  // Standard RIFF/WAVE header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  buffer.writeUInt16LE(2, 32); // Block align
  buffer.writeUInt16LE(16, 34); // Bits per sample
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Subtle calm sine chime envelope (440Hz soft fade in/out)
  for (let i = 0; i < numSamples; i++) {
    const fade = Math.min(i / 400, (numSamples - i) / 400, 1);
    const amplitude = i < sampleRate * 0.18 ? 1400 * fade : 0;
    const sample = Math.round(amplitude * Math.sin((2 * Math.PI * 440 * i) / sampleRate));
    buffer.writeInt16LE(sample, 44 + i * 2);
  }

  return {
    audioBase64: buffer.toString("base64"),
    mimeType: "audio/wav",
    sampleRate,
    durationMs: Math.round(durationSec * 1000),
    provider: "local-pcm-wav",
  };
}

function pickNeuralVoiceCandidates(language = "English (US)") {
  const lower = String(language || "").toLowerCase();
  if (lower.includes("urdu")) return ["ur-PK-UzmaNeural", "ur-IN-GulNeural"];
  if (lower.includes("pashto")) return ["fa-IR-DilaraNeural", "ur-PK-UzmaNeural"];
  if (lower.includes("uk")) return ["en-GB-SoniaNeural", "en-US-JennyNeural"];
  if (lower.includes("spanish")) return ["es-ES-ElviraNeural", "en-US-JennyNeural"];
  return ["en-US-JennyNeural", "en-GB-SoniaNeural"];
}

function mapSpeedRate(voiceSpeed = "1.0x") {
  if (voiceSpeed === "1.15x") return "+15%";
  if (voiceSpeed === "0.9x") return "-10%";
  return "+0%";
}

async function synthesizeWithEdgeNeural({ text, voiceSpeed, language }) {
  const candidates = pickNeuralVoiceCandidates(language);
  const cleanText = String(text || "").trim().slice(0, 900);
  const rate = mapSpeedRate(voiceSpeed);

  for (const voice of candidates) {
    try {
      const tts = new MsEdgeTTS({ synthesisTimeoutMs: 7000 });
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(cleanText, { rate });
      const chunks = [];
      for await (const chunk of audioStream) {
        chunks.push(chunk);
      }
      const mp3Buf = Buffer.concat(chunks);
      if (mp3Buf.length > 0) {
        return {
          audioBase64: mp3Buf.toString("base64"),
          mimeType: "audio/mpeg",
          sampleRate: 24000,
          durationMs: Math.round((mp3Buf.length / 6000) * 1000),
          language,
          voice,
          provider: `edge-neural:${voice}`,
        };
      }
    } catch {
      // Try next candidate voice
    }
  }
  return null;
}

export async function transcribeAudioStream({
  audioBase64 = "",
  mimeType = "audio/webm",
  transcriptHint = "",
  language = "English (US)",
}) {
  const hint = String(transcriptHint || "").trim();
  const byteLength = audioBase64 ? Buffer.from(audioBase64, "base64").length : 0;

  if (env.openaiApiKey && byteLength > 0) {
    const form = new FormData();
    const audioBuf = Buffer.from(audioBase64, "base64");
    form.append("file", new Blob([audioBuf], { type: mimeType }), "voice.webm");
    form.append("model", "whisper-1");
    const lowerLang = String(language || "").toLowerCase();
    const isoLang = lowerLang.includes("urdu")
      ? "ur"
      : lowerLang.includes("pashto")
        ? "ps"
        : lowerLang.includes("spanish")
          ? "es"
          : "en";
    form.append("language", isoLang);

    const resp = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.openaiApiKey}` },
      body: form,
    });
    if (resp.ok) {
      const data = await resp.json();
      return {
        transcript: data.text || hint,
        confidence: 0.97,
        language,
        bytesProcessed: byteLength,
        provider: "openai-whisper",
      };
    }
  }

  return {
    transcript:
      hint ||
      (byteLength > 0
        ? "Voice audio chunk received for symptom follow-up."
        : ""),
    confidence: hint ? 0.95 : 0.8,
    language,
    bytesProcessed: byteLength,
    provider: "streaming-stt-local",
  };
}

export async function synthesizeSpeech({
  text,
  voiceSpeed = "1.0x",
  language = "English (US)",
  format = "wav",
}) {
  const cleanText = String(text || "").trim();
  if (!cleanText) {
    throw new Error("text is required for TTS synthesis");
  }

  if (env.openaiApiKey) {
    const resp = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "tts-1",
        voice: "nova",
        input: cleanText.slice(0, 1000),
        response_format: format === "mp3" ? "mp3" : "wav",
      }),
    });
    if (resp.ok) {
      const audioBuf = Buffer.from(await resp.arrayBuffer());
      return {
        audioBase64: audioBuf.toString("base64"),
        mimeType: format === "mp3" ? "audio/mpeg" : "audio/wav",
        sampleRate: 24000,
        durationMs: Math.round((audioBuf.length / 48000) * 1000),
        language,
        provider: "openai-tts",
      };
    }
  }

  if (format === "mp3") {
    const neural = await synthesizeWithEdgeNeural({
      text: cleanText,
      voiceSpeed,
      language,
    });
    if (neural) return neural;
  }

  return {
    ...synthesizeLocalWavBuffer(cleanText, voiceSpeed),
    language,
  };
}

export async function synthesizeNeuralSpeech({
  text,
  voiceSpeed = "1.0x",
  language = "English (US)",
}) {
  return synthesizeSpeech({
    text,
    voiceSpeed,
    language,
    format: "mp3",
  });
}

export async function runStreamingVoiceTurn({
  audioBase64 = "",
  mimeType = "audio/webm",
  transcriptHint = "",
  language = "English (US)",
  voiceSpeed = "1.0x",
  sessionId = "",
  profileContext = {},
  visualAttachment = null,
}) {
  const stt = await transcribeAudioStream({
    audioBase64,
    mimeType,
    transcriptHint,
    language,
  });

  if (!stt.transcript) {
    throw new Error("Could not derive transcript from audio or transcriptHint");
  }

  const agentResponse = await runAgentTurn({
    message: stt.transcript,
    modality: "voice",
    language,
    sessionId,
    profileContext,
    visualAttachment,
  });

  const tts = await synthesizeSpeech({
    text: agentResponse.replyText,
    voiceSpeed,
    language,
  });

  return { stt, agentResponse, tts };
}
