import { Router } from "express";
import {
  createProfile,
  deleteProfile,
  getActiveProfile,
  listProfiles,
  updateProfile,
} from "../controllers/familyController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";

const router = Router();

router.use(requireAuth);
router.get("/profiles", attachFamilyProfile, listProfiles);
router.get("/profiles/active", attachFamilyProfile, getActiveProfile);
router.post("/profiles", createProfile);
router.patch("/profiles/:id", updateProfile);
router.delete("/profiles/:id", deleteProfile);

export default router;
