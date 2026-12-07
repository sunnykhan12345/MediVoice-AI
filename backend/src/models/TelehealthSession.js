import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const telehealthSessionSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    visitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      index: true,
    },
    roomId: { type: String, required: true, unique: true, index: true },
    providerName: { type: String, default: "" },
    e2eeEnabled: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["waiting", "active", "ended"],
      default: "waiting",
    },
    joinedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const TelehealthSession =
  mongoose.models.TelehealthSession ||
  mongoose.model("TelehealthSession", telehealthSessionSchema);
