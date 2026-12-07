import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const medicationSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    name: { type: String, required: true, trim: true, maxlength: 140 },
    dosage: { type: String, default: "", trim: true },
    schedule: { type: String, default: "Daily", trim: true },
    category: {
      type: String,
      enum: ["medication", "supplement", "routine"],
      default: "medication",
    },
    prescribedBy: { type: String, default: "", trim: true },
    pharmacy: { type: String, default: "", trim: true },
    refillsRemaining: { type: Number, default: 0, min: 0 },
    nextRefillDate: { type: String, default: "" },
    instructions: { type: String, default: "" },
    takenToday: { type: Boolean, default: false },
    lastLoggedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["active", "paused", "completed"],
      default: "active",
    },
  },
  { timestamps: true }
);

export const Medication =
  mongoose.models.Medication || mongoose.model("Medication", medicationSchema);
