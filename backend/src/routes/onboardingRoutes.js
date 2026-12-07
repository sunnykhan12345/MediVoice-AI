import { Router } from "express";
import { saveOnboardingPreferences } from "../controllers/onboardingController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";

const router = Router();

router.put(
  "/preferences",
  requireAuth,
  attachFamilyProfile,
  saveOnboardingPreferences
);

export default router;
