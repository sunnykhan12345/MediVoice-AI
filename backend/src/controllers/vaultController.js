import { DocumentRecord, VisualCheck } from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";
import {
  deleteVaultFile,
  downloadDecryptedFile,
  uploadEncryptedFile,
} from "../services/storageVaultService.js";
import { assertValidObjectId } from "./crudFactory.js";

function sanitizeVaultItem(doc) {
  const obj = doc.toObject();
  if (obj.encryption) {
    obj.encryption = {
      algorithm: obj.encryption.algorithm,
      sha256: obj.encryption.sha256,
      encrypted: true,
    };
  }
  return obj;
}

function createVaultHandlers(
  Model,
  { resourceName, category, allowedMimes = null, extractFields, updateFields }
) {
  const list = asyncHandler(async (req, res) => {
    const query = { ownerId: req.user._id, profileId: req.profileId };
    if (req.query.category) query.category = req.query.category;
    if (req.query.status) query.status = req.query.status;

    const items = await Model.find(query).sort({ createdAt: -1 });
    res.json({
      ok: true,
      count: items.length,
      items: items.map(sanitizeVaultItem),
    });
  });

  const getById = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const item = await Model.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!item) throw new ApiError(404, `${resourceName} not found`);
    res.json({ ok: true, item: sanitizeVaultItem(item) });
  });

  const upload = asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new ApiError(400, "No file uploaded (field name: file)");
    }
    if (allowedMimes && !allowedMimes.has(req.file.mimetype)) {
      throw new ApiError(
        400,
        `Unsupported MIME type for ${resourceName}: ${req.file.mimetype}`
      );
    }

    const vaultMeta = await uploadEncryptedFile(req.file.buffer, {
      category,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
    });

    try {
      const extra = extractFields(req);
      const item = await Model.create({
        ...extra,
        ...vaultMeta,
        ownerId: req.user._id,
        profileId: req.profileId,
      });

      res.status(201).json({ ok: true, item: sanitizeVaultItem(item) });
    } catch (err) {
      await deleteVaultFile(vaultMeta);
      throw err;
    }
  });

  const downloadDecrypted = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const item = await Model.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!item) throw new ApiError(404, `${resourceName} not found`);

    const plainBuffer = await downloadDecryptedFile(item);
    res.setHeader("Content-Type", item.mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${item.originalName.replace(/"/g, "")}"`
    );
    res.send(plainBuffer);
  });

  const updateById = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const updates = {};
    for (const field of updateFields) {
      if (req.body?.[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const item = await Model.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user._id, profileId: req.profileId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!item) throw new ApiError(404, `${resourceName} not found`);
    res.json({ ok: true, item: sanitizeVaultItem(item) });
  });

  const deleteById = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const item = await Model.findOneAndDelete({
      _id: req.params.id,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!item) throw new ApiError(404, `${resourceName} not found`);

    await deleteVaultFile(item);
    res.json({ ok: true, deletedId: req.params.id });
  });

  return { list, getById, upload, downloadDecrypted, updateById, deleteById };
}

export const visualCheckVault = createVaultHandlers(VisualCheck, {
  resourceName: "VisualCheck",
  category: "visual-checks",
  allowedMimes: new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
    "image/gif",
    "image/avif",
  ]),
  extractFields: (req) => ({
    title: req.body?.title || req.file.originalname || "Visual Check Photo",
    bodyArea: req.body?.bodyArea || "Skin / General",
    lightingQuality: req.body?.lightingQuality || "daylight",
    status: req.body?.status || "uploaded",
    observations: {
      surface: req.body?.surface || "",
      appearance: req.body?.appearance || "",
      borders: req.body?.borders || "",
      notes: req.body?.notes || "",
    },
  }),
  updateFields: ["title", "bodyArea", "lightingQuality", "observations", "clinicalFlags", "status"],
});

export const documentVault = createVaultHandlers(DocumentRecord, {
  resourceName: "DocumentRecord",
  category: "documents",
  extractFields: (req) => ({
    title: req.body?.title || req.file.originalname || "Clinical Document",
    category: req.body?.category || "other",
    providerName: req.body?.providerName || "",
    documentDate: req.body?.documentDate || "",
    plainLanguageSummary: req.body?.plainLanguageSummary || "",
    tags:
      typeof req.body?.tags === "string"
        ? req.body.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : Array.isArray(req.body?.tags)
        ? req.body.tags
        : [],
  }),
  updateFields: [
    "title",
    "category",
    "providerName",
    "documentDate",
    "plainLanguageSummary",
    "tags",
  ],
});
