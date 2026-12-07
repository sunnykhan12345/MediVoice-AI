import mongoose from "mongoose";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";

function pickFields(source, allowedFields) {
  const result = {};
  if (!source || typeof source !== "object") return result;
  for (const field of allowedFields) {
    if (source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

export function assertValidObjectId(id, label = "ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
}

export function createProfileScopedCrud(
  Model,
  {
    resourceName,
    allowedFields = [],
    filterFields = [],
    searchFields = [],
    defaultSort = { createdAt: -1 },
  }
) {
  const list = asyncHandler(async (req, res) => {
    const query = { ownerId: req.user._id, profileId: req.profileId };

    for (const field of filterFields) {
      if (req.query[field] !== undefined && req.query[field] !== "") {
        query[field] = req.query[field];
      }
    }

    if (req.query.q && searchFields.length > 0) {
      const regex = new RegExp(String(req.query.q).trim(), "i");
      query.$or = searchFields.map((field) => ({ [field]: regex }));
    }

    const items = await Model.find(query).sort(defaultSort);
    res.json({ ok: true, count: items.length, items });
  });

  const getById = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const item = await Model.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!item) {
      throw new ApiError(404, `${resourceName} not found`);
    }
    res.json({ ok: true, item });
  });

  const create = asyncHandler(async (req, res) => {
    const data = pickFields(req.body, allowedFields);
    const item = await Model.create({
      ...data,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    res.status(201).json({ ok: true, item });
  });

  const updateById = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const updates = pickFields(req.body, allowedFields);
    const item = await Model.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user._id, profileId: req.profileId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!item) {
      throw new ApiError(404, `${resourceName} not found`);
    }
    res.json({ ok: true, item });
  });

  const deleteById = asyncHandler(async (req, res) => {
    assertValidObjectId(req.params.id, resourceName);
    const item = await Model.findOneAndDelete({
      _id: req.params.id,
      ownerId: req.user._id,
      profileId: req.profileId,
    });
    if (!item) {
      throw new ApiError(404, `${resourceName} not found`);
    }
    res.json({ ok: true, deletedId: req.params.id });
  });

  return { list, getById, create, updateById, deleteById };
}
