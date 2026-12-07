import mongoose from "mongoose";
import { profileScopeFields } from "./sharedSchemas.js";

const turnSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    modality: {
      type: String,
      enum: ["voice", "text", "visual"],
      default: "text",
    },
    text: { type: String, required: true },
    badge: { type: String, default: "" },
    citations: { type: Array, default: [] },
    visualCheckId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VisualCheck",
      default: null,
    },
  },
  { timestamps: true }
);

const conversationSchema = new mongoose.Schema(
  {
    ...profileScopeFields,
    title: { type: String, default: "MediVoice AI Session", trim: true },
    modality: {
      type: String,
      enum: ["voice", "text", "visual", "multimodal"],
      default: "multimodal",
    },
    contextTags: { type: [String], default: [] },
    turns: { type: [turnSchema], default: [] },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Conversation =
  mongoose.models.Conversation ||
  mongoose.model("Conversation", conversationSchema);
