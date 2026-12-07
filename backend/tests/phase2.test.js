import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { configureCloudinary } from "../src/config/cloudinary.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { hasCloudinaryConfig, hasMongoConfig } from "../src/config/environment.js";
import {
  Allergy,
  Appointment,
  DocumentRecord,
  FamilyProfile,
  LabResult,
  Medication,
  User,
  Vaccination,
  VisitSummary,
  VisualCheck,
} from "../src/models/index.js";

let server;
let baseUrl;
let mongoConnected = false;

test.before(async () => {
  configureCloudinary();
  if (hasMongoConfig()) {
    await connectDatabase();
    mongoConnected = true;
  }

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mongoConnected) {
    await disconnectDatabase();
  }
});

test("Phase 2 routes require JWT authentication", async () => {
  for (const path of [
    "/v1/ai/visual-check",
    "/v1/documents",
    "/v1/medications",
    "/v1/labs/results",
    "/v1/allergies",
    "/v1/immunizations",
    "/v1/appointments",
    "/v1/visits",
  ]) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `${path} should reject unauthenticated access`);
  }
});

test("Full Phase 2 Encrypted Vault (Cloudinary) & Clinical CRUD flow", async (t) => {
  if (!mongoConnected) {
    t.skip("MONGO_URI not configured");
    return;
  }

  const testEmail = `phase2_test_${Date.now()}@medivoice.local`;
  let userId = null;

  try {
    const regRes = await fetch(`${baseUrl}/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Maya Patel",
        email: testEmail,
        password: "StrongPassword123!",
      }),
    });
    assert.equal(regRes.status, 201);
    const { token, user } = await regRes.json();
    userId = user._id;

    const jsonHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // 1. Encrypted Visual Check Photo Upload -> Decrypt Download -> Delete
    const samplePng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );
    const visualForm = new FormData();
    visualForm.append("title", "Forearm Dry Patch Check");
    visualForm.append("bodyArea", "Left Forearm");
    visualForm.append(
      "file",
      new Blob([samplePng], { type: "image/png" }),
      "forearm-check.png"
    );

    const vcUpload = await fetch(`${baseUrl}/v1/ai/visual-check/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: visualForm,
    });
    assert.equal(vcUpload.status, 201);
    const vcData = await vcUpload.json();
    assert.equal(vcData.item.encryption.encrypted, true);
    assert.equal(vcData.item.encryption.algorithm, "aes-256-gcm");
    if (hasCloudinaryConfig()) {
      assert.equal(vcData.item.storageProvider, "cloudinary");
    }

    const vcImageRes = await fetch(
      `${baseUrl}/v1/ai/visual-check/${vcData.item._id}/image`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    assert.equal(vcImageRes.status, 200);
    const decryptedPng = Buffer.from(await vcImageRes.arrayBuffer());
    assert.equal(Buffer.compare(decryptedPng, samplePng), 0);

    // 2. Encrypted Document Vault PDF Upload -> Decrypt Download -> Delete
    const samplePdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n");
    const docForm = new FormData();
    docForm.append("title", "Comprehensive Metabolic Panel PDF");
    docForm.append("category", "lab_report");
    docForm.append("providerName", "Quest Diagnostics");
    docForm.append(
      "file",
      new Blob([samplePdf], { type: "application/pdf" }),
      "cmp-report.pdf"
    );

    const docUpload = await fetch(`${baseUrl}/v1/documents/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: docForm,
    });
    assert.equal(docUpload.status, 201);
    const docData = await docUpload.json();
    assert.equal(docData.item.encryption.encrypted, true);

    const docDownload = await fetch(
      `${baseUrl}/v1/documents/${docData.item._id}/download`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    assert.equal(docDownload.status, 200);
    const decryptedPdf = Buffer.from(await docDownload.arrayBuffer());
    assert.equal(Buffer.compare(decryptedPdf, samplePdf), 0);

    // 3. Medications CRUD + Log Toggle + Profile Isolation
    const medCreate = await fetch(`${baseUrl}/v1/medications`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Cetirizine 10mg",
        dosage: "1 tablet",
        schedule: "Evening",
        refillsRemaining: 2,
      }),
    });
    assert.equal(medCreate.status, 201);
    const medId = (await medCreate.json()).item._id;

    const medLog = await fetch(`${baseUrl}/v1/medications/${medId}/log`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ takenToday: true }),
    });
    assert.equal(medLog.status, 200);
    assert.equal((await medLog.json()).item.takenToday, true);

    const childRes = await fetch(`${baseUrl}/v1/family/profiles`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ fullName: "Arjun Patel", relationship: "child" }),
    });
    const childId = (await childRes.json()).profile._id;
    const childMeds = await fetch(`${baseUrl}/v1/medications`, {
      headers: { Authorization: `Bearer ${token}`, "X-Profile-Id": childId },
    });
    assert.equal((await childMeds.json()).count, 0);

    // 4. Labs, Allergies, Vaccinations CRUD
    const labRes = await fetch(`${baseUrl}/v1/labs/results`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        biomarker: "Hemoglobin A1c",
        value: "5.2",
        unit: "%",
        referenceRange: "4.0-5.6%",
        status: "in_range",
      }),
    });
    assert.equal(labRes.status, 201);
    const labId = (await labRes.json()).item._id;

    const allergyRes = await fetch(`${baseUrl}/v1/allergies`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        allergen: "Penicillin",
        category: "medication",
        severity: "severe",
        reaction: "Hives",
      }),
    });
    assert.equal(allergyRes.status, 201);
    const allergyId = (await allergyRes.json()).item._id;

    const vacRes = await fetch(`${baseUrl}/v1/immunizations`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        vaccineName: "Influenza Quadrivalent",
        doseNumber: "Annual 2026",
        administeredAt: "2026-10-12",
      }),
    });
    assert.equal(vacRes.status, 201);
    const vacId = (await vacRes.json()).item._id;

    // 5. Appointments + Pre-Visit Intake
    const apptRes = await fetch(`${baseUrl}/v1/appointments`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        providerName: "Dr. Elena Brooks",
        specialty: "Primary Care",
        visitType: "telehealth",
        scheduledAt: "2026-12-10T10:30:00Z",
        reason: "Dry cough & skin flare follow-up",
      }),
    });
    assert.equal(apptRes.status, 201);
    const apptId = (await apptRes.json()).item._id;

    const intakeRes = await fetch(`${baseUrl}/v1/appointments/${apptId}/intake`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        vitalsSummary: "Temp 98.4F, SpO2 99%",
        medicationChanges: "Started Cetirizine 10mg",
      }),
    });
    assert.equal(intakeRes.status, 200);
    assert.equal((await intakeRes.json()).item.preVisitIntake.intakeCompleted, true);

    // 6. Visit Summary + Questions + Revocable Share Link Lifecycle
    const visitRes = await fetch(`${baseUrl}/v1/visits`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        appointmentId: apptId,
        title: "Respiratory & Skin Follow-Up Brief",
        providerName: "Dr. Elena Brooks",
        chiefConcern: "Evening dry cough and forearm redness",
        questions: [{ text: "Could detergent change explain the rash?", checked: true }],
      }),
    });
    assert.equal(visitRes.status, 201);
    const visitId = (await visitRes.json()).item._id;

    const qRes = await fetch(`${baseUrl}/v1/visits/${visitId}/questions`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({
        questions: [
          { text: "Could detergent change explain the rash?", checked: true },
          { text: "Should I adjust bedroom humidifier target?", checked: true },
        ],
      }),
    });
    assert.equal(qRes.status, 200);
    assert.equal((await qRes.json()).item.questions.length, 2);

    const shareCreate = await fetch(`${baseUrl}/v1/visits/${visitId}/share-links`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ label: "Dr. Brooks Pre-Visit Link", expiresInHours: 48 }),
    });
    assert.equal(shareCreate.status, 201);
    const { shareLink, publicPath } = await shareCreate.json();

    const publicView = await fetch(`${baseUrl}${publicPath}`);
    assert.equal(publicView.status, 200);
    assert.equal((await publicView.json()).sharedSummary.questions.length, 2);

    const revokeRes = await fetch(
      `${baseUrl}/v1/visits/${visitId}/share-links/${shareLink._id}`,
      { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
    );
    assert.equal(revokeRes.status, 200);

    const revokedView = await fetch(`${baseUrl}${publicPath}`);
    assert.equal(revokedView.status, 410);

    // 7. Cleanup vault files via DELETE APIs (also deletes Cloudinary objects)
    const delVc = await fetch(`${baseUrl}/v1/ai/visual-check/${vcData.item._id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delVc.status, 200);

    const delDoc = await fetch(`${baseUrl}/v1/documents/${docData.item._id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delDoc.status, 200);

    // Cleanup clinical CRUD via DELETE APIs
    for (const delPath of [
      `/v1/medications/${medId}`,
      `/v1/labs/results/${labId}`,
      `/v1/allergies/${allergyId}`,
      `/v1/immunizations/${vacId}`,
      `/v1/appointments/${apptId}`,
      `/v1/visits/${visitId}`,
    ]) {
      const delRes = await fetch(`${baseUrl}${delPath}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(delRes.status, 200);
    }
  } finally {
    if (userId) {
      await Promise.all([
        VisualCheck.deleteMany({ ownerId: userId }),
        DocumentRecord.deleteMany({ ownerId: userId }),
        Medication.deleteMany({ ownerId: userId }),
        LabResult.deleteMany({ ownerId: userId }),
        Allergy.deleteMany({ ownerId: userId }),
        Vaccination.deleteMany({ ownerId: userId }),
        Appointment.deleteMany({ ownerId: userId }),
        VisitSummary.deleteMany({ ownerId: userId }),
        FamilyProfile.deleteMany({ ownerId: userId }),
        User.findByIdAndDelete(userId),
      ]);
    }
  }
});
