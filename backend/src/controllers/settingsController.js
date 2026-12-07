import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";

function assignAllowedFields(target, source, allowedKeys) {
  if (!source || typeof source !== "object") return;
  for (const key of allowedKeys) {
    if (source[key] !== undefined) {
      target[key] = source[key];
    }
  }
}

export const getSettings = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    account: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      planTier: req.user.planTier,
      avatarUrl: req.user.avatarUrl,
      authProvider: req.user.authProvider,
    },
    onboarding: req.user.onboarding,
    settings: req.user.settings,
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const { fullName, planTier, preferences, privacy, notifications } = req.body || {};

  if (fullName !== undefined) {
    const trimmed = String(fullName).trim();
    if (!trimmed) throw new ApiError(400, "fullName cannot be empty");
    req.user.fullName = trimmed;
  }

  if (planTier && ["essential", "plus", "family"].includes(planTier)) {
    req.user.planTier = planTier;
  }

  assignAllowedFields(req.user.settings.preferences, preferences, [
    "voiceLanguage",
    "voiceSpeed",
    "captionSize",
    "highContrast",
    "dailyReminderTime",
  ]);

  assignAllowedFields(req.user.settings.privacy, privacy, [
    "saveSessionHistory",
    "retainVisualChecks",
    "shareContextWithCareTeam",
    "wearableSyncEnabled",
    "anonymizedAnalytics",
  ]);

  assignAllowedFields(req.user.settings.notifications, notifications, [
    "medicationReminders",
    "refillAlerts",
    "appointmentReminders",
    "labResultAlerts",
  ]);

  await req.user.save();

  res.json({
    ok: true,
    account: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      planTier: req.user.planTier,
      avatarUrl: req.user.avatarUrl,
    },
    settings: req.user.settings,
  });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No file uploaded (field name: file)");
  }

  const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
    folder: "medivoice-ai/avatars",
    resourceType: "image",
  });

  if (req.user.avatarPublicId) {
    await deleteFromCloudinary(req.user.avatarPublicId, "image").catch(() => null);
  }

  req.user.avatarUrl = uploaded.url;
  req.user.avatarPublicId = uploaded.publicId;
  await req.user.save();

  res.json({
    ok: true,
    avatarUrl: uploaded.url,
    publicId: uploaded.publicId,
  });
});
