import { Conversation, VisualCheck } from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";
import {
  callAiEngine,
  executePersistedAgentTurn,
  loadProfileClinicalContext,
} from "../services/aiAgentService.js";
import { assertValidObjectId } from "./crudFactory.js";

export const runAgentTurn = asyncHandler(async (req, res) => {
  const { message, modality = "text", conversationId, visualCheckId } = req.body || {};
  const result = await executePersistedAgentTurn({
    user: req.user,
    familyProfile: req.familyProfile,
    message,
    modality,
    conversationId,
    visualCheckId,
  });

  res.json({
    ok: true,
    ...result,
  });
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

  const aiAnalysis = await callAiEngine("/visual-check/analyze", {
    title: title || visualDoc?.title || "Visual Check",
    bodyArea: bodyArea || visualDoc?.bodyArea || "Skin / General",
    lightingQuality: lightingQuality || visualDoc?.lightingQuality || "daylight",
    notes: notes || visualDoc?.observations?.notes || "",
    profileContext,
  });

  if (visualDoc) {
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
