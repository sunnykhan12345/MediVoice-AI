import { Router } from "express";
import { getMe, login, logout, register } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, attachFamilyProfile, getMe);

export default router;
