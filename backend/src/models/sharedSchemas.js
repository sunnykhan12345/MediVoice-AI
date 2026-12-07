import mongoose from "mongoose";

export const encryptedVaultFields = {
  storageProvider: {
    type: String,
    enum: ["s3", "cloudinary", "memory"],
    required: true,
  },
  objectKey: { type: String, required: true },
  encryptedUrl: { type: String, required: true },
  mimeType: { type: String, required: true },
  originalName: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  encryption: {
    algorithm: { type: String, default: "aes-256-gcm" },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    sha256: { type: String, required: true },
  },
};

export const profileScopeFields = {
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  profileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FamilyProfile",
    required: true,
    index: true,
  },
};
