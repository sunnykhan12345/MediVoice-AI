import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const appointmentSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    providerName: { type: String, required: true, trim: true, maxlength: 140 },
    specialty: { type: String, default: "Primary Care", trim: true },
    visitType: {
      type: String,
      enum: ["in_person", "telehealth"],
      default: "in_person",
    },
    scheduledAt: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    reason: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["scheduled", "confirmed", "completed", "cancelled"],
      default: "scheduled",
    },
    preVisitIntake: {
      vitalsSummary: { type: String, default: "" },
      medicationChanges: { type: String, default: "" },
      intakeCompleted: { type: Boolean, default: false },
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Appointment =
  mongoose.models.Appointment ||
  mongoose.model("Appointment", appointmentSchema);
