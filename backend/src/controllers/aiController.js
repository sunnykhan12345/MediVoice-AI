import { env } from "../config/environment.js";
import {
  Allergy,
  Conversation,
  LabResult,
  Medication,
  VisualCheck,
} from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";
import { assertValidObjectId } from "./crudFactory.js";

async function loadProfileClinicalContext(ownerId, profile) {
  const [allergies, medications, labs] = await Promise.all([
    Allergy.find({ ownerId, profileId: profile._id, active: true })
      .select("allergen severity category")
      .lean(),
    Medication.find({ ownerId, profileId: profile._id, status: "active" })
      .select("name dosage schedule")
      .lean(),
    LabResult.find({ ownerId, profileId: profile._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("biomarker value unit status")
      .lean(),
  ]);

  return {
    profileName: profile.fullName,
    primaryFocus: profile.primaryFocus || "",
    allergies: [
      ...(profile.knownAllergies || []),
      ...allergies.map((a) => a.allergen),
    ],
    medications,
    labs,
  };
}

async function callAiEngine(path, payload = null, method = "POST") {
  const url = `${env.aiEngineUrl}${path}`;
  const res = await fetch(url, {
    method,
    headers: payload ? { "Content-Type": "application/json" } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data.error || "AI Engine request failed");
  }
  return data;
}

export const runAgentTurn = asyncHandler(async (req, res) => {
  const { message, modality = "text", conversationId, visualCheckId } = req.body || {};
  if (!message || !String(message).trim()) {
    throw new ApiError(400, "message is required");
  }

  let visualAttachment = null;
  if (visualCheckId) {
    assertValidObjectId(visualCheckId, "VisualCheck");
    const vc = await VisualCheck.findOne({
      _id: visualCheckId,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!vc) throw new ApiError(404, "VisualCheck not found");
    visualAttachment = {
      title: vc.title,
      bodyArea: vc.bodyArea,
      lightingQuality: vc.lightingQuality,
      notes: vc.observations?.notes || "",
    };
  }

  let conversation = null;
  if (conversationId) {
    assertValidObjectId(conversationId, "Conversation");
    conversation = await Conversation.findOne({
      _id: conversationId,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!conversation) throw new ApiError(404, "Conversation not found");
  }

  const profileContext = await loadProfileClinicalContext(
    req.user._id,
    req.familyProfile
  );

  const aiResult = await callAiEngine("/agent/turn", {
    message: String(message).trim(),
    modality,
    sessionId: conversation ? String(conversation._id) : "",
    profileContext,
    visualAttachment,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      ownerId: req.user._id,
      profileId: req.profileId,
      title: String(message).trim().slice(0, 60),
      modality: visualAttachment ? "multimodal" : modality,
      contextTags: aiResult.contextUpdates?.allergiesChecked || [],
      turns: [],
    });
  }

  conversation.turns.push(
    {
      role: "user",
      modality: visualAttachment ? "visual" : modality,
      text: String(message).trim(),
      visualCheckId: visualCheckId || null,
    },
    {
      role: "assistant",
      modality: visualAttachment ? "visual" : modality,
      text: aiResult.replyText,
      badge: aiResult.badge,
      citations: aiResult.citations || [],
    }
  );
  conversation.lastMessageAt = new Date();
  await conversation.save();

  res.json({
    ok: true,
    conversationId: conversation._id,
    ...aiResult,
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
