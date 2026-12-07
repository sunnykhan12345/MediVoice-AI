import mongoose from "mongoose";
import { FamilyProfile } from "../models/index.js";
import { ApiError, asyncHandler } from "./errorMiddleware.js";

export const attachFamilyProfile = asyncHandler(async (req, _res, next) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required before profile resolution");
  }

  const requestedId =
    req.headers["x-profile-id"] || req.query.profileId || req.user.defaultProfileId;

  let profile = null;

  if (requestedId) {
    if (!mongoose.Types.ObjectId.isValid(requestedId)) {
      throw new ApiError(400, "Invalid X-Profile-Id format");
    }
    profile = await FamilyProfile.findById(requestedId);
    if (!profile) {
      throw new ApiError(404, "Family profile not found");
    }
    if (String(profile.ownerId) !== String(req.user._id)) {
      throw new ApiError(403, "You do not have access to this family profile");
    }
  } else {
    profile =
      (await FamilyProfile.findOne({ ownerId: req.user._id, isDefault: true })) ||
      (await FamilyProfile.findOne({ ownerId: req.user._id }).sort({ createdAt: 1 }));
  }

  if (!profile) {
    profile = await FamilyProfile.create({
      ownerId: req.user._id,
      fullName: req.user.fullName,
      relationship: "self",
      isDefault: true,
    });
    req.user.defaultProfileId = profile._id;
    await req.user.save();
  }

  req.familyProfile = profile;
  req.profileId = profile._id;
  next();
});
