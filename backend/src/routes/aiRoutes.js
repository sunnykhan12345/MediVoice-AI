import { Router } from "express";
import {
  analyzeVisualCheck,
  getConversationById,
  listConversations,
  runAgentTurn,
} from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";

const router = Router();
router.use(requireAuth, attachFamilyProfile);

router.post("/agent/turn", runAgentTurn);
router.post("/visual-check/analyze", analyzeVisualCheck);
router.get("/conversations", listConversations);
router.get("/conversations/:id", getConversationById);

export default router;
