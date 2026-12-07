import { Router } from "express";
import {
  getSettings,
  updateSettings,
  uploadAvatar,
} from "../controllers/settingsController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadSingleFile } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(requireAuth);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);
router.post("/avatar", uploadSingleFile, uploadAvatar);

export default router;
