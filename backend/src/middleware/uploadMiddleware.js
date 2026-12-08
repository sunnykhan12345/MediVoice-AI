import multer from "multer";
import { ApiError } from "./errorMiddleware.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
  "image/avif",
  "application/pdf",
]);

export const uploadSingleFile = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(
          400,
          "Unsupported file type. Allowed: JPEG, PNG, WEBP, HEIC, GIF, AVIF, PDF"
        )
      );
    }
    return cb(null, true);
  },
}).single("file");
