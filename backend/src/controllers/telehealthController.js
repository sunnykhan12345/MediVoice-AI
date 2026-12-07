import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/environment.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";
import { Appointment, TelehealthSession } from "../models/index.js";
import { assertValidObjectId } from "./crudFactory.js";

const DEFAULT_ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

export const createRoomToken = asyncHandler(async (req, res) => {
  const { visitId } = req.params;
  assertValidObjectId(visitId, "visitId");

  const appointment = await Appointment.findOne({
    _id: visitId,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!appointment) {
    throw new ApiError(404, "Appointment not found for this profile");
  }

  const roomId = `mv-visit-${visitId}`;
  const session = await TelehealthSession.findOneAndUpdate(
    { visitId, ownerId: req.user._id, profileId: req.profileId },
    {
      $setOnInsert: {
        roomId,
        providerName: appointment.providerName,
        e2eeEnabled: true,
      },
      $set: {
        status: "active",
        joinedAt: new Date(),
        endedAt: null,
      },
    },
    { upsert: true, new: true }
  );

  const participantRole =
    req.body?.role === "clinician" ? "clinician" : "patient";
  const expiresInSeconds = 7200;

  const token = jwt.sign(
    {
      typ: "webrtc_room",
      sub: String(req.user._id),
      profileId: String(req.profileId),
      visitId: String(visitId),
      roomId: session.roomId,
      role: participantRole,
      jti: crypto.randomBytes(8).toString("hex"),
    },
    env.jwtSecret,
    { expiresIn: expiresInSeconds }
  );

  res.status(201).json({
    ok: true,
    visitId,
    roomId: session.roomId,
    token,
    participantRole,
    expiresInSeconds,
    e2eeEnabled: session.e2eeEnabled,
    signalingPath: `/v1/telehealth/signal?token=${token}`,
    iceServers: DEFAULT_ICE_SERVERS,
    appointment: {
      providerName: appointment.providerName,
      specialty: appointment.specialty,
      scheduledAt: appointment.scheduledAt,
      visitType: appointment.visitType,
    },
  });
});

export const getSessionStatus = asyncHandler(async (req, res) => {
  const { visitId } = req.params;
  assertValidObjectId(visitId, "visitId");

  const session = await TelehealthSession.findOne({
    visitId,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!session) {
    throw new ApiError(404, "Telehealth session not initialized");
  }

  res.json({ ok: true, session });
});

export const endSession = asyncHandler(async (req, res) => {
  const { visitId } = req.params;
  assertValidObjectId(visitId, "visitId");

  const session = await TelehealthSession.findOneAndUpdate(
    { visitId, ownerId: req.user._id, profileId: req.profileId },
    { $set: { status: "ended", endedAt: new Date() } },
    { new: true }
  );
  if (!session) {
    throw new ApiError(404, "Telehealth session not found");
  }

  if (req.body?.notes !== undefined) {
    await Appointment.findOneAndUpdate(
      { _id: visitId, ownerId: req.user._id, profileId: req.profileId },
      { $set: { notes: String(req.body.notes) } }
    );
  }

  res.json({ ok: true, session });
});
