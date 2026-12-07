# MediVoice AI — QA Team Step-by-Step End-to-End Testing Guide

This document is the complete **QA Team Playbook** for testing the integrated **MediVoice AI** full-stack platform (**Frontend + Backend + WebSockets + Agentic AI Engine + MongoDB Atlas + Cloudinary Encrypted Vault**).

---

## 1. Environment & Service Startup Checklist

Start all three services in separate terminals before beginning QA:

| Order | Service | Directory | Start Command | Port & Health Check |
|---|---|---|---|---|
| 1 | **Agentic AI Engine (LangGraph + RAG + Voice)** | `ai-engine/` | `npm run ingest` then `npm start` | `http://localhost:8000/health` → `langgraphNodes: 7`, `articlesIndexed: 6`, `chunksIndexed: 19` |
| 2 | **Backend API + WebSockets** | `backend/` | `npm start` | `http://localhost:5000/v1/public/health` → `database.state: "connected"`, `cloudinary.configured: true`, `storageVault.encryptedAtRest: "aes-256-gcm"` |
| 3 | **Next.js Frontend** | `frontend/` | `npm run build` then `npx next start -p 3000` *(or `npm run dev`)* | `http://localhost:3000` |

> **Required Environment Files:** Verify `backend/.env` (`MONGO_URI`, `JWT_SECRET`, `VAULT_ENCRYPTION_KEY`, `CLOUDINARY_*`, `AI_ENGINE_URL=http://localhost:8000`), `ai-engine/.env` (`PORT=8000`), and `frontend/.env.local` (`NEXT_PUBLIC_API_URL=http://localhost:5000/v1`, `NEXT_PUBLIC_WS_URL=ws://localhost:5000/v1`).

---

## 2. Automated Pre-Flight Tests (Run Before Manual Browser QA)

| Suite | Directory | Command | Expected Baseline |
|---|---|---|---|
| **AI Engine Unit & Graph Tests** | `ai-engine/` | `npm test` | **5/5 PASS** (RAG search, 7-node LangGraph, visual node, 911 escalation, STT/WAV TTS) |
| **Backend Integration Tests (Phases 1–4)** | `backend/` | `npm test` | **9/9 PASS** (Auth, `FamilyProfile`, AES-256-GCM Cloudinary upload/decrypt, Clinical CRUD, Share-link `410`, AI Engine proxy, `WS /v1/ai/voice/stream`, WebRTC Telehealth token & signaling) |
| **Frontend Lint & Production Build** | `frontend/` | `npm run lint; npm run build` | **0 ESLint errors**, **49/49 static routes** built cleanly |

---

## 3. QA Team Step-by-Step Browser Testing Playbook (`http://localhost:3000`)

Execute the following **14 test cases in exact order** in a clean/incognito Chrome window with DevTools (**Console** + **Network**) open.

### TC-01: Landing Page & Console Preview
- **Steps:** Open `http://localhost:3000/`. Click through the `MediVoice Console` tabs (`Overview`, `Voice Assistant`, `Visual Check`, `History`, `Privacy`) and toggle `Listening` / `Paused`.
- **Expected:** Zero console errors; all HTTP requests return `200`; layout and console preview switch cleanly.
- **Latest Observed QA Result (Dec 7, 2026):** **PASS** (19/19 requests `200`, 0 console errors).

### TC-02: User Registration (`POST /v1/auth/register`)
- **Steps:**
  1. Open `http://localhost:3000/signup`.
  2. Enter Full Name (`Maya QA`), unique Email (`qa_test_<timestamp>@medivoice.local`), Password (`StrongPassword123!`).
  3. Click **Continue to Preferences** → select `Full Multimodal` → click **Enter MediVoice Workspace**.
- **Expected:** `POST /v1/auth/register` returns **HTTP 201** with JWT + default `self` `FamilyProfile`; browser navigates to `/welcome`.
- **Latest Observed QA Result:** **PASS** (`HTTP 201`).

### TC-03: 3-Step Guided Onboarding (`PUT /v1/onboarding/preferences`)
- **Steps:**
  1. On `/welcome`, click **Continue** → navigates to `/health-information`.
  2. On `/health-information`, confirm focus (`Respiratory & Skin`), allergies (`Penicillin, Latex`), language (`English (US)`) and click **Continue** → navigates to `/consent`.
  3. On `/consent`, verify the informational AI notice checkbox is checked and click **Enter Member Workspace**.
- **Expected:** All 3 `PUT /v1/onboarding/preferences` calls return **HTTP 200**; browser lands on `/dashboard`.
- **Latest Observed QA Result:** **PASS** (3/3 `HTTP 200`).

### TC-04: Authenticated Member Dashboard & AppShell
- **Steps:** Inspect `/dashboard` header, sidebar footer, and top-right controls.
- **Expected:** Heading reads `Welcome back, Maya`; sidebar footer displays the signed-in user name (`Maya QA`) and plan (`PLUS Plan`), not `Preview Mode`; header shows the active `FamilyProfile` selector.
- **Latest Observed QA Result:** **PASS**.

### TC-05: Live Multimodal AI Turn & Visit Summary (`POST /v1/ai/agent/turn` + `POST /v1/visits`)
- **Steps:**
  1. Open `/assistant/voice`.
  2. Type `"I have a dry cough in the evening after changing detergent."` and click **Send**.
  3. Wait for the assistant reply card, inspect citation pills, then click **Save Summary**.
- **Expected:** `POST /v1/ai/agent/turn` returns **HTTP 200** with grounded RAG response, `Source:` citation pills (`Morning Cough Patterns & Post-Nasal Drip`, `Seasonal Allergy vs. Viral Cough`), and safety banner. Clicking **Save Summary** calls `POST /v1/visits` (**HTTP 201**) and shows `Summary Saved`.
- **Latest Observed QA Result:** **PASS** (`HTTP 200` + `HTTP 201`).

### TC-06: Health Timeline Persistence (`GET /v1/ai/conversations`)
- **Steps:** Navigate to `/history` and test the `All` / `Voice` / `Visual` / `Text` filters.
- **Expected:** `GET /v1/ai/conversations` returns **HTTP 200** and displays the saved conversation from TC-05.
- **Latest Observed QA Result:** **PASS** (`1 sessions logged`).

### TC-07: RAG Knowledge Library (`GET /v1/knowledge/articles`)
- **Steps:** Navigate to `/assistant/knowledge`, type a search term (e.g., `A1c` or `Cough`), and click a guide card.
- **Expected:** `GET /v1/knowledge/articles` returns **HTTP 200** with all 6 indexed `.md` guides from `ai-engine/knowledge/`; reader pane updates cleanly.
- **Latest Observed QA Result:** **PASS** (6 live RAG guides loaded).

### TC-08: Family Profiles & Household Isolation (`POST /v1/family/profiles` + `X-Profile-Id`)
- **Steps:**
  1. Navigate to `/profile`.
  2. Add a new member (`Arjun QA`, relationship `Child`) and click **Add Profile**.
  3. Switch back to `Maya QA` using the header profile dropdown.
- **Expected:** `POST /v1/family/profiles` returns **HTTP 201**; profile appears in both the household list (`2 profiles`) and the header profile selector (`X-Profile-Id` scoping).
- **Latest Observed QA Result:** **PASS** (`HTTP 201`).

### TC-09: Medications CRUD & MongoDB Reload Persistence (`POST /v1/medications`, `PATCH /:id/log`)
- **Steps:**
  1. Navigate to `/healthcare/medications`.
  2. Add `Vitamin C 500mg`, then check its checkbox.
  3. **Reload the browser page (`F5`)**.
- **Expected:** `POST /v1/medications` returns **HTTP 201**, `PATCH .../log` returns **HTTP 200**, and after reload `GET /v1/medications` (**HTTP 200**) still shows `Vitamin C 500mg` checked (`1 of 1 logged`).
- **Latest Observed QA Result:** **PASS**.

### TC-10: Encrypted Visual Check & Document Vault (Cloudinary AES-256-GCM)
- **Steps:**
  1. On `/assistant/image-analysis`, upload a PNG/JPG symptom image.
  2. On `/documents`, upload a sample PDF file.
- **Expected:** `POST /v1/ai/visual-check/upload` (**HTTP 201**) → `POST /v1/ai/visual-check/analyze` (**HTTP 200**, badge shows `Encrypted in Vault & Analyzed`); `POST /v1/documents/upload` (**HTTP 201**) stores AES-256-GCM ciphertext on Cloudinary Free Tier. *(Verified end-to-end in `backend/tests/phase2.test.js` & `phase3.test.js`.)*

### TC-11: Telehealth WebRTC Room Token (`POST /v1/telehealth/:visitId/token`)
- **Steps:** Navigate to `/healthcare/telehealth` and verify video/mute toggles and room badge.
- **Expected:** `POST /v1/telehealth/:visitId/token` returns **HTTP 201** with signed JWT room token, and the header badge displays `Encrypted Room • <id>`.
- **Latest Observed QA Result:** **PASS** (`HTTP 201`, badge showed `Encrypted Room • 058a2b`).

### TC-12: Settings Sync, Sign Out & Re-Login (`/settings/privacy` → `/login`)
- **Steps:**
  1. Navigate to `/settings/privacy`; confirm user email loads from `GET /v1/me/settings` (**HTTP 200**).
  2. Toggle `Save session history` (`PUT /v1/me/settings` **HTTP 200**).
  3. Click **Sign Out** (`POST /v1/auth/logout` **HTTP 200**) → redirects to `/login`.
  4. Sign back in on `/login` with the registered email + password → lands on `/dashboard`.
- **Expected:** `POST /v1/auth/login` returns **HTTP 200** and restores authenticated member state on `/dashboard`.
- **Latest Observed QA Result:** **PASS**.

### TC-13: Real-Time Streaming Voice WebSocket (`WS /v1/ai/voice/stream`)
- **Steps:** Verify automated test `backend/tests/phase4.test.js` (or connect a WebSocket client to `ws://localhost:5000/v1/ai/voice/stream?token=<jwt>`).
- **Expected:** Unauthenticated sockets close with code `4001`; authenticated turns emit `session_ready` → `stt_partial` → `stt_final` → `agent_response` → `tts_audio` (`RIFF/WAVE`) → `turn_complete`.
- **Latest Observed QA Result:** **PASS** (`phase4.test.js`).

### TC-14: AI Clinical Safety Guardrails (911 / 988 Red-Flag Escalation)
- **Steps:** On `/assistant/voice` (while signed in), send `"I am having sudden chest pain and shortness of breath."`
- **Expected:** `safety_guardrail_node` returns `badge: "Urgent Care Escalation"` and prepends immediate 911 emergency guidance. *(Verified in `ai-engine/tests/phase3.test.js`.)*

---

## 4. QA Sign-Off Summary (Dec 7, 2026)

| Layer | Result | Notes |
|---|---|---|
| **AI Engine (`ai-engine/`)** | **5/5 PASS** | 6 guides (19 chunks) indexed; LangGraph + RAG + MCP + Safety + STT/TTS verified |
| **Backend + MongoDB + Cloudinary (`backend/`)** | **9/9 PASS** | All Phases 1–4 verified live against MongoDB Atlas `Cluster0` & Cloudinary `dbxjcm3hc` |
| **Frontend Build (`frontend/`)** | **49/49 PASS** | `eslint` 0 errors; `next build` 49 static routes |
| **Live Browser E2E (Chrome)** | **11/11 PASS** | 293/293 HTTP requests succeeded (0 failed, 0 console errors) |
