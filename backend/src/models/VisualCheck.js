import mongoose from "mongoose";
import { encryptedVaultFields, profileScopeFields } from "./sharedSchemas.js";

const visualCheckSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    title: { type: String, required: true, trim: true, maxlength: 140 },
    bodyArea: { type: String, default: "Skin / General", trim: true },
    lightingQuality: {
      type: String,
      enum: ["daylight", "indoor", "low_light", "unknown"],
      default: "daylight",
    },
    ...encryptedVaultFields,
    observations: {
      surface: { type: String, default: "" },
      appearance: { type: String, default: "" },
      borders: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    clinicalFlags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["uploaded", "analyzed"],
      default: "uploaded",
    },
  },
  { timestamps: true }
);

export const VisualCheck =
  mongoose.models.VisualCheck ||
  mongoose.model("VisualCheck", visualCheckSchema);
