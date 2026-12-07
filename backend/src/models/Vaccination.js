import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const vaccinationSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    vaccineName: { type: String, required: true, trim: true, maxlength: 140 },
    doseNumber: { type: String, default: "1", trim: true },
    administeredAt: { type: String, default: "" },
    nextDueDate: { type: String, default: "" },
    provider: { type: String, default: "", trim: true },
    lotNumber: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Vaccination =
  mongoose.models.Vaccination ||
  mongoose.model("Vaccination", vaccinationSchema);
