import { Conversation, VisualCheck } from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";
import {
  callAiEngine,
  executePersistedAgentTurn,
  loadProfileClinicalContext,
} from "../services/aiAgentService.js";
import { downloadDecryptedFile } from "../services/storageVaultService.js";
import { assertValidObjectId } from "./crudFactory.js";

export const runAgentTurn = asyncHandler(async (req, res) => {
  const {
    message,
    modality = "text",
    language,
    conversationId,
    visualCheckId,
  } = req.body || {};
  const result = await executePersistedAgentTurn({
    user: req.user,
    familyProfile: req.familyProfile,
    message,
    modality,
    language:
      language || req.user.settings?.preferences?.voiceLanguage || "English (US)",
    conversationId,
    visualCheckId,
  });

  res.json({
    ok: true,
    ...result,
  });
});

export const speakVoiceText = asyncHandler(async (req, res) => {
  const { text, language, voiceSpeed } = req.body || {};
  if (!text || !String(text).trim()) {
    throw new ApiError(400, "text is required");
  }
  const data = await callAiEngine("/voice/tts", {
    text: String(text).trim(),
    language:
      language || req.user.settings?.preferences?.voiceLanguage || "English (US)",
    voiceSpeed:
      voiceSpeed || req.user.settings?.preferences?.voiceSpeed || "1.0x",
    format: "mp3",
  });
  res.json(data);
});

export const analyzeVisualCheck = asyncHandler(async (req, res) => {
  const { visualCheckId, title, bodyArea, lightingQuality, notes } = req.body || {};

  let visualDoc = null;
  if (visualCheckId) {
    assertValidObjectId(visualCheckId, "VisualCheck");
    visualDoc = await VisualCheck.findOne({
      _id: visualCheckId,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!visualDoc) throw new ApiError(404, "VisualCheck not found");
  }

  const profileContext = await loadProfileClinicalContext(
    req.user._id,
    req.familyProfile
  );

  let imageBase64 = "";
  if (visualDoc) {
    try {
      const plainBuffer = await downloadDecryptedFile(visualDoc);
      imageBase64 = plainBuffer.toString("base64");
    } catch {
      imageBase64 = "";
    }
  }

  const aiAnalysis = await callAiEngine("/visual-check/analyze", {
    title: title || visualDoc?.title || "Visual Check",
    originalName: visualDoc?.originalName || title || "",
    mimeType: visualDoc?.mimeType || "",
    sizeBytes: visualDoc?.sizeBytes || 0,
    imageBase64,
    bodyArea: bodyArea || visualDoc?.bodyArea || "Skin / General",
    lightingQuality: lightingQuality || visualDoc?.lightingQuality || "daylight",
    notes: notes || visualDoc?.observations?.notes || "",
    profileContext,
  });

  if (visualDoc) {
    if (aiAnalysis.observations?.bodyArea) {
      visualDoc.bodyArea = aiAnalysis.observations.bodyArea;
    }
    visualDoc.observations = {
      surface: aiAnalysis.observations?.surface || "",
      appearance: aiAnalysis.observations?.appearance || "",
      borders: aiAnalysis.observations?.borders || "",
      notes: aiAnalysis.observations?.notes || "",
    };
    visualDoc.clinicalFlags = aiAnalysis.observations?.clinicalFlags || [];
    visualDoc.status = "analyzed";
    await visualDoc.save();
  }

  res.json({
    ok: true,
    visualCheckId: visualDoc?._id || null,
    status: visualDoc ? visualDoc.status : "analyzed",
    ...aiAnalysis,
  });
});

export const listConversations = asyncHandler(async (req, res) => {
  const items = await Conversation.find({
    ownerId: req.user._id,
    profileId: req.profileId,
  }).sort({ lastMessageAt: -1 });
  res.json({ ok: true, count: items.length, items });
});

export const getConversationById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, "Conversation");
  const item = await Conversation.findOne({
    _id: req.params.id,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!item) throw new ApiError(404, "Conversation not found");
  res.json({ ok: true, item });
});

export const listKnowledgeArticles = asyncHandler(async (_req, res) => {
  const data = await callAiEngine("/rag/articles", null, "GET");
  res.json(data);
});

export const searchKnowledgeArticles = asyncHandler(async (req, res) => {
  const q = encodeURIComponent(String(req.query.q || ""));
  const topK = Number(req.query.topK || 3);
  const data = await callAiEngine(`/rag/search?q=${q}&topK=${topK}`, null, "GET");
  res.json(data);
});
