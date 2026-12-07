import { Router } from "express";
import {
  createRoomToken,
  endSession,
  getSessionStatus,
} from "../controllers/telehealthController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";

const router = Router();
router.use(requireAuth, attachFamilyProfile);

router.post("/:visitId/token", createRoomToken);
router.get("/:visitId/session", getSessionStatus);
router.post("/:visitId/end", endSession);

export default router;
