import bcrypt from "bcryptjs";
import { FamilyProfile, User } from "../models/index.js";
import { signAccessToken } from "../utils/jwt.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";

function buildAuthPayload(user, activeProfile) {
  const token = signAccessToken({
    sub: String(user._id),
    email: user.email,
  });

  return {
    ok: true,
    token,
    user: user.toSafeJSON(),
    activeProfile,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, preferredMode } = req.body || {};

  if (!fullName || !email || !password) {
    throw new ApiError(400, "fullName, email, and password are required");
  }
  if (String(password).length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters long");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    passwordHash,
    authProvider: "local",
    onboarding: {
      preferredMode: preferredMode || "multimodal",
    },
  });

  const defaultProfile = await FamilyProfile.create({
    ownerId: user._id,
    fullName: user.fullName,
    relationship: "self",
    isDefault: true,
  });

  user.defaultProfileId = defaultProfile._id;
  await user.save();

  res.status(201).json(buildAuthPayload(user, defaultProfile));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new ApiError(400, "email and password are required");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

  if (!user || !user.passwordHash) {
    throw new ApiError(401, "Invalid email or password");
  }

  const matches = await bcrypt.compare(String(password), user.passwordHash);
  if (!matches) {
    throw new ApiError(401, "Invalid email or password");
  }

  const activeProfile =
    (user.defaultProfileId &&
      (await FamilyProfile.findById(user.defaultProfileId))) ||
    (await FamilyProfile.findOne({ ownerId: user._id }).sort({ createdAt: 1 }));

  res.json(buildAuthPayload(user, activeProfile));
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    user: req.user.toSafeJSON(),
    activeProfile: req.familyProfile,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    ok: true,
    message: "Signed out successfully",
  });
});
