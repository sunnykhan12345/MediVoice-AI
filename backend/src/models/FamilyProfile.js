import mongoose from "mongoose";

const familyProfileSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    relationship: {
      type: String,
      enum: ["self", "spouse", "child", "parent", "other"],
      default: "self",
    },
    dateOfBirth: { type: String, default: "" },
    bloodType: { type: String, default: "" },
    primaryFocus: { type: String, default: "" },
    knownAllergies: { type: [String], default: [] },
    chronicConditions: { type: [String], default: [] },
    emergencyNotes: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    avatarPublicId: { type: String, default: "" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const FamilyProfile =
  mongoose.models.FamilyProfile ||
  mongoose.model("FamilyProfile", familyProfileSchema);
