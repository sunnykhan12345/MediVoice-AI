import { Router } from "express";
import { documentVault, visualCheckVault } from "../controllers/vaultController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { attachFamilyProfile } from "../middleware/profileMiddleware.js";
import { uploadSingleFile } from "../middleware/uploadMiddleware.js";

function createVaultRouter(handlers, { uploadPaths, streamSuffix }) {
  const router = Router();
  router.use(requireAuth, attachFamilyProfile);

  router.get("/", handlers.list);
  for (const path of uploadPaths) {
    router.post(path, uploadSingleFile, handlers.upload);
  }
  router.get("/:id", handlers.getById);
  router.get(`/:id/${streamSuffix}`, handlers.downloadDecrypted);
  router.patch("/:id", handlers.updateById);
  router.delete("/:id", handlers.deleteById);

  return router;
}

export const visualCheckRoutes = createVaultRouter(visualCheckVault, {
  uploadPaths: ["/", "/upload"],
  streamSuffix: "image",
});

export const documentRoutes = createVaultRouter(documentVault, {
  uploadPaths: ["/", "/upload"],
  streamSuffix: "download",
});
