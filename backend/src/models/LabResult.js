import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const labResultSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    panelName: { type: String, default: "Comprehensive Panel", trim: true },
    biomarker: { type: String, required: true, trim: true, maxlength: 120 },
    value: { type: String, required: true, trim: true },
    unit: { type: String, default: "", trim: true },
    referenceRange: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["in_range", "borderline", "out_of_range"],
      default: "in_range",
    },
    collectedAt: { type: String, default: "" },
    orderedBy: { type: String, default: "", trim: true },
    plainLanguageExplanation: { type: String, default: "" },
  },
  { timestamps: true }
);

export const LabResult =
  mongoose.models.LabResult || mongoose.model("LabResult", labResultSchema);
