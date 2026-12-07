import crypto from "node:crypto";
import {
  Allergy,
  Appointment,
  LabResult,
  Medication,
  Vaccination,
  VisitSummary,
} from "../models/index.js";
import { ApiError, asyncHandler } from "../middleware/errorMiddleware.js";
import { assertValidObjectId, createProfileScopedCrud } from "./crudFactory.js";

export const medicationsCrud = createProfileScopedCrud(Medication, {
  resourceName: "Medication",
  allowedFields: [
    "name",
    "dosage",
    "schedule",
    "category",
    "prescribedBy",
    "pharmacy",
    "refillsRemaining",
    "nextRefillDate",
    "instructions",
    "takenToday",
    "status",
  ],
  filterFields: ["category", "status"],
  searchFields: ["name", "prescribedBy", "pharmacy"],
});

export const toggleMedicationLog = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, "Medication");
  const medication = await Medication.findOne({
    _id: req.params.id,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!medication) throw new ApiError(404, "Medication not found");

  medication.takenToday =
    typeof req.body?.takenToday === "boolean"
      ? req.body.takenToday
      : !medication.takenToday;
  medication.lastLoggedAt = medication.takenToday ? new Date() : null;
  await medication.save();

  res.json({ ok: true, item: medication });
});

export const labsCrud = createProfileScopedCrud(LabResult, {
  resourceName: "LabResult",
  allowedFields: [
    "panelName",
    "biomarker",
    "value",
    "unit",
    "referenceRange",
    "status",
    "collectedAt",
    "orderedBy",
    "plainLanguageExplanation",
  ],
  filterFields: ["status", "panelName"],
  searchFields: ["biomarker", "panelName", "orderedBy"],
});

export const allergiesCrud = createProfileScopedCrud(Allergy, {
  resourceName: "Allergy",
  allowedFields: [
    "allergen",
    "category",
    "severity",
    "reaction",
    "diagnosedDate",
    "avoidanceNotes",
    "active",
  ],
  filterFields: ["category", "severity", "active"],
  searchFields: ["allergen", "reaction"],
});

export const vaccinationsCrud = createProfileScopedCrud(Vaccination, {
  resourceName: "Vaccination",
  allowedFields: [
    "vaccineName",
    "doseNumber",
    "administeredAt",
    "nextDueDate",
    "provider",
    "lotNumber",
    "location",
    "notes",
  ],
  searchFields: ["vaccineName", "provider", "lotNumber"],
});

export const appointmentsCrud = createProfileScopedCrud(Appointment, {
  resourceName: "Appointment",
  allowedFields: [
    "providerName",
    "specialty",
    "visitType",
    "scheduledAt",
    "location",
    "reason",
    "status",
    "preVisitIntake",
    "notes",
  ],
  filterFields: ["status", "visitType"],
  searchFields: ["providerName", "specialty", "reason"],
});

export const submitPreVisitIntake = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, "Appointment");
  const { vitalsSummary, medicationChanges, notes } = req.body || {};

  const appointment = await Appointment.findOne({
    _id: req.params.id,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!appointment) throw new ApiError(404, "Appointment not found");

  appointment.preVisitIntake = {
    vitalsSummary: vitalsSummary ?? appointment.preVisitIntake?.vitalsSummary ?? "",
    medicationChanges:
      medicationChanges ?? appointment.preVisitIntake?.medicationChanges ?? "",
    intakeCompleted: true,
  };
  if (notes !== undefined) appointment.notes = notes;
  await appointment.save();

  res.json({ ok: true, item: appointment });
});

export const visitsCrud = createProfileScopedCrud(VisitSummary, {
  resourceName: "VisitSummary",
  allowedFields: [
    "appointmentId",
    "title",
    "visitDate",
    "providerName",
    "chiefConcern",
    "symptomTimeline",
    "aiTakeaways",
    "visualCheckIds",
    "questions",
  ],
  searchFields: ["title", "providerName", "chiefConcern"],
});

export const updateVisitQuestions = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.visitId, "VisitSummary");
  if (!Array.isArray(req.body?.questions)) {
    throw new ApiError(400, "questions must be an array of { text, checked }");
  }

  const visit = await VisitSummary.findOneAndUpdate(
    { _id: req.params.visitId, ownerId: req.user._id, profileId: req.profileId },
    { $set: { questions: req.body.questions } },
    { new: true, runValidators: true }
  );
  if (!visit) throw new ApiError(404, "VisitSummary not found");

  res.json({ ok: true, item: visit });
});

export const createShareLink = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.visitId, "VisitSummary");
  const visit = await VisitSummary.findOne({
    _id: req.params.visitId,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!visit) throw new ApiError(404, "VisitSummary not found");

  const token = crypto.randomBytes(16).toString("hex");
  const expiresInHours = Number(req.body?.expiresInHours || 72);
  const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

  visit.shareLinks.push({
    token,
    label: req.body?.label || "Clinician Read-Only Brief",
    expiresAt,
  });
  await visit.save();

  const createdLink = visit.shareLinks[visit.shareLinks.length - 1];
  res.status(201).json({
    ok: true,
    shareLink: createdLink,
    publicPath: `/v1/public/shared-visits/${token}`,
  });
});

export const revokeShareLink = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.visitId, "VisitSummary");
  const visit = await VisitSummary.findOne({
    _id: req.params.visitId,
    ownerId: req.user._id,
    profileId: req.profileId,
  });
  if (!visit) throw new ApiError(404, "VisitSummary not found");

  const link = visit.shareLinks.id(req.params.linkId);
  if (!link) throw new ApiError(404, "Share link not found");

  link.revokedAt = new Date();
  await visit.save();

  res.json({ ok: true, revokedLinkId: req.params.linkId });
});

export const getPublicSharedVisit = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const visit = await VisitSummary.findOne({ "shareLinks.token": token });
  if (!visit) {
    throw new ApiError(404, "Shared visit summary not found");
  }

  const link = visit.shareLinks.find((item) => item.token === token);
  if (
    !link ||
    link.revokedAt ||
    (link.expiresAt && link.expiresAt.getTime() < Date.now())
  ) {
    throw new ApiError(410, "This shared visit link has expired or been revoked");
  }

  res.json({
    ok: true,
    sharedSummary: {
      title: visit.title,
      visitDate: visit.visitDate,
      providerName: visit.providerName,
      chiefConcern: visit.chiefConcern,
      symptomTimeline: visit.symptomTimeline,
      aiTakeaways: visit.aiTakeaways,
      questions: visit.questions,
    },
  });
});
