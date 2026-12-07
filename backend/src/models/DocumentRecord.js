import mongoose from "mongoose";
import { encryptedVaultFields, profileScopeFields } from "./sharedSchemas.js";

const documentRecordSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: String,
      enum: [
        "lab_report",
        "prescription",
        "imaging",
        "discharge_summary",
        "insurance",
        "other",
      ],
      default: "other",
    },
    providerName: { type: String, default: "", trim: true },
    documentDate: { type: String, default: "" },
    plainLanguageSummary: { type: String, default: "" },
    tags: { type: [String], default: [] },
    ...encryptedVaultFields,
  },
  { timestamps: true }
);

export const DocumentRecord =
  mongoose.models.DocumentRecord ||
  mongoose.model("DocumentRecord", documentRecordSchema);
