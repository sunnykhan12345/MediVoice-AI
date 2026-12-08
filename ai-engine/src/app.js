import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/environment.js";
import { runAgentTurn } from "./graph/workflow.js";
import { ingestKnowledgeBase } from "./rag/ingest.js";
import { vectorStore } from "./rag/vectorStore.js";
import {
  runStreamingVoiceTurn,
  synthesizeNeuralSpeech,
  synthesizeSpeech,
  transcribeAudioStream,
} from "./voice/voicePipeline.js";

export function createAiApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "25mb" }));
  if (env.nodeEnv !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "medivoice-ai-engine",
      langgraphNodes: 7,
      articlesIndexed: vectorStore.listArticles().length,
      chunksIndexed: vectorStore.chunks.length,
    });
  });

  app.post("/rag/ingest", (_req, res) => {
    const stats = ingestKnowledgeBase({ persist: true });
    res.json({ ok: true, ...stats });
  });

  app.get("/rag/articles", (_req, res) => {
    res.json({ ok: true, articles: vectorStore.listArticles() });
  });

  app.get("/rag/search", (req, res) => {
    const q = String(req.query.q || "");
    const topK = Number(req.query.topK || 3);
    const hits = vectorStore.search(q, topK);
    res.json({ ok: true, query: q, count: hits.length, hits });
  });

  app.post("/agent/turn", async (req, res, next) => {
    try {
      const {
        message,
        modality,
        language,
        sessionId,
        profileContext,
        visualAttachment,
      } = req.body || {};
      if (!message || !String(message).trim()) {
        return res.status(400).json({ ok: false, error: "message is required" });
      }
      const response = await runAgentTurn({
        message: String(message).trim(),
        modality: modality || "text",
        language: language || "English (US)",
        sessionId: sessionId || "",
        profileContext: profileContext || {},
        visualAttachment: visualAttachment || null,
      });
      res.json({ ok: true, ...response });
    } catch (err) {
      next(err);
    }
  });

  app.post("/visual-check/analyze", async (req, res, next) => {
    try {
      const {
        bodyArea,
        lightingQuality,
        notes,
        profileContext,
        title,
        originalName,
        mimeType,
        sizeBytes,
        imageBase64,
      } = req.body || {};
      const message = `Visual check review for ${title || bodyArea || "uploaded photo"}. ${notes || ""}`.trim();
      const response = await runAgentTurn({
        message,
        modality: "visual",
        profileContext: profileContext || {},
        visualAttachment: {
          title: title || originalName || "Visual Check",
          originalName: originalName || title || "",
          mimeType: mimeType || "",
          sizeBytes: sizeBytes || 0,
          imageBase64: imageBase64 || "",
          bodyArea: bodyArea || "Skin / General",
          lightingQuality: lightingQuality || "daylight",
          notes: notes || "",
        },
      });
      res.json({
        ok: true,
        observations: response.visualObservation,
        safety: response.safety,
        citations: response.citations,
        recommendedQuestions: response.recommendedQuestions,
        graphTrace: response.graphTrace,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/voice/stt", async (req, res, next) => {
    try {
      const result = await transcribeAudioStream(req.body || {});
      res.json({ ok: true, ...result });
    } catch (err) {
      next(err);
    }
  });

  app.post("/voice/tts", async (req, res, next) => {
    try {
      const result = await synthesizeSpeech(req.body || {});
      res.json({ ok: true, ...result });
    } catch (err) {
      next(err);
    }
  });

  app.post("/voice/speak", async (req, res, next) => {
    try {
      const result = await synthesizeNeuralSpeech(req.body || {});
      res.json({ ok: true, ...result });
    } catch (err) {
      next(err);
    }
  });

  app.post("/voice/turn", async (req, res, next) => {
    try {
      const result = await runStreamingVoiceTurn(req.body || {});
      res.json({ ok: true, ...result });
    } catch (err) {
      next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    res.status(500).json({ ok: false, error: err.message || "AI Engine error" });
  });

  return app;
}
