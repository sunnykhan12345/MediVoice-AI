import { env } from "../config/environment.js";
import { ApiError } from "../middleware/errorMiddleware.js";
import {
  Allergy,
  Conversation,
  LabResult,
  Medication,
  VisualCheck,
} from "../models/index.js";
import { assertValidObjectId } from "../controllers/crudFactory.js";

export async function loadProfileClinicalContext(ownerId, profile) {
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

export async function callAiEngine(path, payload = null, method = "POST") {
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

export async function executePersistedAgentTurn({
  user,
  familyProfile,
  message,
  modality = "text",
  conversationId = null,
  visualCheckId = null,
}) {
  const cleanMessage = String(message || "").trim();
  if (!cleanMessage) {
    throw new ApiError(400, "message is required");
  }

  let visualAttachment = null;
  if (visualCheckId) {
    assertValidObjectId(visualCheckId, "VisualCheck");
    const vc = await VisualCheck.findOne({
      _id: visualCheckId,
      ownerId: user._id,
      profileId: familyProfile._id,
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
      ownerId: user._id,
      profileId: familyProfile._id,
    });
    if (!conversation) throw new ApiError(404, "Conversation not found");
  }

  const profileContext = await loadProfileClinicalContext(user._id, familyProfile);

  const aiResult = await callAiEngine("/agent/turn", {
    message: cleanMessage,
    modality,
    sessionId: conversation ? String(conversation._id) : "",
    profileContext,
    visualAttachment,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      ownerId: user._id,
      profileId: familyProfile._id,
      title: cleanMessage.slice(0, 60),
      modality: visualAttachment ? "multimodal" : modality,
      contextTags: aiResult.contextUpdates?.allergiesChecked || [],
      turns: [],
    });
  }

  conversation.turns.push(
    {
      role: "user",
      modality: visualAttachment ? "visual" : modality,
      text: cleanMessage,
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

  return {
    conversationId: conversation._id,
    ...aiResult,
  };
}
