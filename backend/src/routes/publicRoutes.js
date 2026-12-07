import { Router } from "express";
import { getCloudinaryStatus } from "../config/cloudinary.js";
import { getDatabaseStatus } from "../config/database.js";
import { getPublicSharedVisit } from "../controllers/clinicalController.js";
import { getActiveStorageProvider } from "../services/storageVaultService.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "medivoice-ai-backend",
    phase: "phase-4-realtime-voice-telehealth",
    database: getDatabaseStatus(),
    cloudinary: getCloudinaryStatus(),
    storageVault: {
      provider: getActiveStorageProvider(),
      encryptedAtRest: "aes-256-gcm",
    },
    timestamp: new Date().toISOString(),
  });
});

router.get("/shared-visits/:token", getPublicSharedVisit);

export default router;
