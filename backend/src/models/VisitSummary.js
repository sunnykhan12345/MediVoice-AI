import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const questionItemSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    checked: { type: Boolean, default: true },
  },
  { _id: true }
);

const shareLinkSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, index: true },
    label: { type: String, default: "Clinician Read-Only Brief", trim: true },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const visitSummarySchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    visitDate: { type: String, default: "" },
    providerName: { type: String, default: "", trim: true },
    chiefConcern: { type: String, default: "" },
    symptomTimeline: { type: String, default: "" },
    aiTakeaways: { type: [String], default: [] },
    visualCheckIds: [
      { type: mongoose.Schema.Types.ObjectId, ref: "VisualCheck" },
    ],
    questions: { type: [questionItemSchema], default: [] },
    shareLinks: { type: [shareLinkSchema], default: [] },
  },
  { timestamps: true }
);

export const VisitSummary =
  mongoose.models.VisitSummary ||
  mongoose.model("VisitSummary", visitSummarySchema);
