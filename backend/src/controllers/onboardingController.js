import { FamilyProfile } from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";

function normalizeStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export const saveOnboardingPreferences = asyncHandler(async (req, res) => {
  const {
    preferredMode,
    primaryFocus,
    knownAllergies,
    preferredLanguage,
    consentAccepted,
    saveSessionHistory,
  } = req.body || {};

  if (consentAccepted === false) {
    throw new ApiError(
      400,
      "Informational AI and privacy consent must be accepted to complete onboarding"
    );
  }

  const allergiesList = normalizeStringList(knownAllergies);

  if (preferredMode) {
    req.user.onboarding.preferredMode = preferredMode;
  }
  if (primaryFocus !== undefined) {
    req.user.onboarding.primaryFocus = String(primaryFocus).trim();
  }
  if (knownAllergies !== undefined) {
    req.user.onboarding.knownAllergies = allergiesList;
  }
  if (preferredLanguage) {
    req.user.onboarding.preferredLanguage = String(preferredLanguage).trim();
    req.user.settings.preferences.voiceLanguage = String(preferredLanguage).trim();
  }
  if (consentAccepted === true) {
    req.user.onboarding.consentAccepted = true;
    req.user.onboarding.consentAcceptedAt = new Date();
    req.user.onboarding.completed = true;
  }
  if (typeof saveSessionHistory === "boolean") {
    req.user.settings.privacy.saveSessionHistory = saveSessionHistory;
  }

  await req.user.save();

  const selfProfile = await FamilyProfile.findOne({
    ownerId: req.user._id,
    relationship: "self",
  });
  if (selfProfile) {
    if (primaryFocus !== undefined) {
      selfProfile.primaryFocus = req.user.onboarding.primaryFocus;
    }
    if (knownAllergies !== undefined) {
      selfProfile.knownAllergies = allergiesList;
    }
    await selfProfile.save();
  }

  res.json({
    ok: true,
    onboarding: req.user.onboarding,
    settings: req.user.settings,
    activeProfile: selfProfile || req.familyProfile,
  });
});
