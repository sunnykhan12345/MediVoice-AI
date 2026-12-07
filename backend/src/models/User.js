import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    authProvider: {
      type: String,
      enum: ["local", "google", "apple"],
      default: "local",
    },
    planTier: {
      type: String,
      enum: ["essential", "plus", "family"],
      default: "plus",
    },
    avatarUrl: { type: String, default: "" },
    avatarPublicId: { type: String, default: "" },
    defaultProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FamilyProfile",
      default: null,
    },
    onboarding: {
      completed: { type: Boolean, default: false },
      preferredMode: {
        type: String,
        enum: ["multimodal", "voice_text", "text_only"],
        default: "multimodal",
      },
      primaryFocus: { type: String, default: "" },
      knownAllergies: { type: [String], default: [] },
      preferredLanguage: { type: String, default: "English (US)" },
      consentAccepted: { type: Boolean, default: false },
      consentAcceptedAt: { type: Date, default: null },
    },
    settings: {
      preferences: {
        voiceLanguage: { type: String, default: "English (US)" },
        voiceSpeed: { type: String, enum: ["0.9x", "1.0x", "1.15x"], default: "1.0x" },
        captionSize: { type: String, enum: ["standard", "large"], default: "standard" },
        highContrast: { type: Boolean, default: false },
        dailyReminderTime: { type: String, default: "08:30" },
      },
      privacy: {
        saveSessionHistory: { type: Boolean, default: true },
        retainVisualChecks: { type: Boolean, default: true },
        shareContextWithCareTeam: { type: Boolean, default: false },
        wearableSyncEnabled: { type: Boolean, default: true },
        anonymizedAnalytics: { type: Boolean, default: false },
      },
      notifications: {
        medicationReminders: { type: Boolean, default: true },
        refillAlerts: { type: Boolean, default: true },
        appointmentReminders: { type: Boolean, default: true },
        labResultAlerts: { type: Boolean, default: true },
      },
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

export const User = mongoose.models.User || mongoose.model("User", userSchema);
