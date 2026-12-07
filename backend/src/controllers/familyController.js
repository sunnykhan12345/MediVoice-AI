import { FamilyProfile } from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";

export const listProfiles = asyncHandler(async (req, res) => {
  const profiles = await FamilyProfile.find({ ownerId: req.user._id }).sort({
    isDefault: -1,
    createdAt: 1,
  });

  res.json({
    ok: true,
    activeProfileId: req.profileId,
    profiles,
  });
});

export const getActiveProfile = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    profile: req.familyProfile,
  });
});

export const createProfile = asyncHandler(async (req, res) => {
  const {
    fullName,
    relationship,
    dateOfBirth,
    bloodType,
    primaryFocus,
    knownAllergies,
    chronicConditions,
    emergencyNotes,
    isDefault,
  } = req.body || {};

  if (!fullName || !String(fullName).trim()) {
    throw new ApiError(400, "fullName is required");
  }

  if (isDefault === true) {
    await FamilyProfile.updateMany(
      { ownerId: req.user._id },
      { $set: { isDefault: false } }
    );
  }

  const profile = await FamilyProfile.create({
    ownerId: req.user._id,
    fullName: String(fullName).trim(),
    relationship: relationship || "other",
    dateOfBirth: dateOfBirth || "",
    bloodType: bloodType || "",
    primaryFocus: primaryFocus || "",
    knownAllergies: Array.isArray(knownAllergies) ? knownAllergies : [],
    chronicConditions: Array.isArray(chronicConditions) ? chronicConditions : [],
    emergencyNotes: emergencyNotes || "",
    isDefault: Boolean(isDefault),
  });

  if (profile.isDefault) {
    req.user.defaultProfileId = profile._id;
    await req.user.save();
  }

  res.status(201).json({
    ok: true,
    profile,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await FamilyProfile.findById(req.params.id);
  if (!profile) {
    throw new ApiError(404, "Family profile not found");
  }
  if (String(profile.ownerId) !== String(req.user._id)) {
    throw new ApiError(403, "You do not have access to this family profile");
  }

  const allowed = [
    "fullName",
    "relationship",
    "dateOfBirth",
    "bloodType",
    "primaryFocus",
    "knownAllergies",
    "chronicConditions",
    "emergencyNotes",
  ];

  for (const field of allowed) {
    if (req.body?.[field] !== undefined) {
      profile[field] = req.body[field];
    }
  }

  if (req.body?.isDefault === true) {
    await FamilyProfile.updateMany(
      { ownerId: req.user._id, _id: { $ne: profile._id } },
      { $set: { isDefault: false } }
    );
    profile.isDefault = true;
    req.user.defaultProfileId = profile._id;
    await req.user.save();
  }

  await profile.save();

  res.json({
    ok: true,
    profile,
  });
});

export const deleteProfile = asyncHandler(async (req, res) => {
  const profile = await FamilyProfile.findById(req.params.id);
  if (!profile) {
    throw new ApiError(404, "Family profile not found");
  }
  if (String(profile.ownerId) !== String(req.user._id)) {
    throw new ApiError(403, "You do not have access to this family profile");
  }
  if (profile.isDefault || profile.relationship === "self") {
    throw new ApiError(400, "Cannot delete the primary/default self profile");
  }

  await profile.deleteOne();

  res.json({
    ok: true,
    deletedId: req.params.id,
  });
});
