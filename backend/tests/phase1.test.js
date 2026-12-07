import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { configureCloudinary, pingCloudinary } from "../src/config/cloudinary.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { hasCloudinaryConfig, hasMongoConfig } from "../src/config/environment.js";
import { FamilyProfile, User } from "../src/models/index.js";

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

test("GET /v1/public/health responds with service status", async () => {
  const res = await fetch(`${baseUrl}/v1/public/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.phase, "phase-1-core-auth-profiles");
  if (mongoConnected) {
    assert.equal(body.database.state, "connected");
  }
});

test("Cloudinary API ping succeeds when configured", async (t) => {
  if (!hasCloudinaryConfig()) {
    t.skip("Cloudinary credentials not configured in backend/.env");
    return;
  }
  const pingRes = await pingCloudinary();
  assert.equal(pingRes.status, "ok");
});

test("Protected Phase 1 endpoints reject unauthenticated requests with 401", async () => {
  for (const path of ["/v1/auth/me", "/v1/me/settings", "/v1/family/profiles"]) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `${path} should return 401 without JWT`);
  }
});

test("Full Phase 1 Auth, Onboarding, Settings & FamilyProfile flow (when MongoDB configured)", async (t) => {
  if (!mongoConnected) {
    t.skip("MONGO_URI not configured in backend/.env");
    return;
  }

  const testEmail = `phase1_test_${Date.now()}@medivoice.local`;
  let createdUserId = null;

  try {
    // 1. Register
    const regRes = await fetch(`${baseUrl}/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Maya Patel",
        email: testEmail,
        password: "StrongPassword123!",
        preferredMode: "multimodal",
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.ok(regBody.token);
    assert.equal(regBody.user.email, testEmail);
    assert.equal(regBody.activeProfile.relationship, "self");
    createdUserId = regBody.user._id;

    // 2. Login
    const loginRes = await fetch(`${baseUrl}/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: "StrongPassword123!",
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${loginBody.token}`,
    };

    // 3. Onboarding preferences
    const onbRes = await fetch(`${baseUrl}/v1/onboarding/preferences`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        preferredMode: "voice_text",
        primaryFocus: "Respiratory & seasonal allergies",
        knownAllergies: ["Penicillin", "Pollen"],
        preferredLanguage: "English (US)",
        consentAccepted: true,
        saveSessionHistory: true,
      }),
    });
    assert.equal(onbRes.status, 200);
    const onbBody = await onbRes.json();
    assert.equal(onbBody.onboarding.completed, true);
    assert.deepEqual(onbBody.activeProfile.knownAllergies, ["Penicillin", "Pollen"]);

    // 4. Settings GET + PUT
    const settingsGet = await fetch(`${baseUrl}/v1/me/settings`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(settingsGet.status, 200);

    const settingsPut = await fetch(`${baseUrl}/v1/me/settings`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        preferences: { voiceSpeed: "1.15x", highContrast: true },
        privacy: { retainVisualChecks: false },
      }),
    });
    assert.equal(settingsPut.status, 200);
    const settingsBody = await settingsPut.json();
    assert.equal(settingsBody.settings.preferences.voiceSpeed, "1.15x");
    assert.equal(settingsBody.settings.privacy.retainVisualChecks, false);

    // 5. Create secondary FamilyProfile + verify X-Profile-Id middleware
    const childRes = await fetch(`${baseUrl}/v1/family/profiles`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        fullName: "Arjun Patel",
        relationship: "child",
        bloodType: "O+",
        knownAllergies: ["Peanut"],
      }),
    });
    assert.equal(childRes.status, 201);
    const childBody = await childRes.json();
    const childId = childBody.profile._id;

    const activeRes = await fetch(`${baseUrl}/v1/family/profiles/active`, {
      headers: {
        Authorization: `Bearer ${loginBody.token}`,
        "X-Profile-Id": childId,
      },
    });
    assert.equal(activeRes.status, 200);
    const activeBody = await activeRes.json();
    assert.equal(activeBody.profile.fullName, "Arjun Patel");

    // 6. Delete child profile
    const delRes = await fetch(`${baseUrl}/v1/family/profiles/${childId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(delRes.status, 200);
  } finally {
    if (createdUserId) {
      await FamilyProfile.deleteMany({ ownerId: createdUserId });
      await User.findByIdAndDelete(createdUserId);
    }
  }
});
