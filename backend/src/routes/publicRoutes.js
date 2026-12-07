import { Router } from "express";
import { getCloudinaryStatus } from "../config/cloudinary.js";
import { getDatabaseStatus } from "../config/database.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "medivoice-ai-backend",
    phase: "phase-1-core-auth-profiles",
    database: getDatabaseStatus(),
    cloudinary: getCloudinaryStatus(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
