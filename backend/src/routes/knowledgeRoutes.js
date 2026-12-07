import { Router } from "express";
import {
  listKnowledgeArticles,
  searchKnowledgeArticles,
} from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/articles", listKnowledgeArticles);
router.get("/search", searchKnowledgeArticles);

export default router;
