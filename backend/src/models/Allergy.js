import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const allergySchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    allergen: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ["medication", "food", "environmental", "other"],
      default: "environmental",
    },
    severity: {
      type: String,
      enum: ["mild", "moderate", "severe"],
      default: "moderate",
    },
    reaction: { type: String, default: "", trim: true },
    diagnosedDate: { type: String, default: "" },
    avoidanceNotes: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Allergy =
  mongoose.models.Allergy || mongoose.model("Allergy", allergySchema);
