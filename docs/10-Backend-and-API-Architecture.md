# MediVoice AI — Backend & AI Engine Architecture Guide

This document defines how the **Backend (`backend/`)** and **Agentic AI Engine (`ai-engine/`)** will be built to power all 36 MediVoice AI frontend screens. Currently, `frontend/` runs with interactive client-side state and mock clinical data; connecting `backend/` and `ai-engine/` turns every screen into a live, persistent, multimodal healthcare workspace.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    Frontend["Next.js Frontend (frontend/)"] -->|REST HTTPS + JWT| Backend["Node.js + Express API (backend/)"]
    Frontend -->|WebSocket WSS| Backend
    Backend -->|Internal RPC / HTTP + WS| AIEngine["Agentic AI Engine (ai-engine/)"]
    Backend --> DB["Primary DB (PostgreSQL / MongoDB)"]
    Backend --> Vault["Encrypted Object Storage (S3 / MinIO for Photos & PDFs)"]
    Backend --> Cache["Redis (Sessions, Rate Limits, Care Alerts)"]
    AIEngine --> VectorDB["Vector Store (Medical RAG Knowledge Base)"]
    AIEngine --> MCP["4 MCP Tool Servers (Chart, Actions, Visits, Knowledge)"]
```

---

## 2. Backend Service Structure (`backend/`)

```text
backend/
├── src/
│   ├── config/
│   │   ├── database.js         # PostgreSQL/MongoDB & Redis connections
│   │   ├── environment.js      # Typed env validation (JWT, S3, AI_ENGINE_URL)
│   │   └── aiProviders.js      # Speech, Vision, and LLM provider credentials
│   ├── models/
│   │   ├── User.js             # Auth, plan tier, encryption keys, preferences
│   │   ├── FamilyProfile.js    # Separate household profiles & medical IDs
│   │   ├── Conversation.js     # Voice/text sessions & active context memory
│   │   ├── Message.js          # Transcript turns, attachments, AI badges
│   │   ├── VisualCheck.js      # Daylight symptom photo metadata & observations
│   │   ├── HealthRecord.js     # Labs, documents, vaccinations, allergies, screenings
│   │   ├── CareItem.js         # Medications, daily routines, refills, symptom check-ins
│   │   ├── WellnessLog.js      # Nutrition, hydration, sleep, activity, mindfulness, wearables
│   │   ├── Appointment.js      # Visits, pre-visit intake, telehealth tokens, care team
│   │   ├── VisitSummary.js     # Pre-appointment briefs & revocable share links
│   │   ├── CaregiverAccess.js  # Scoped caregiver permissions
│   │   ├── InsuranceClaim.js   # Coverage overview & EOB claims
│   │   └── Notification.js     # Care alerts & reminders
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT verification + active FamilyProfile scoping
│   │   ├── rbacCaregiver.js    # Scoped permission guard for caregiver access
│   │   ├── uploadVault.js      # Encrypted multipart upload for photos/PDFs
│   │   └── rateLimiter.js      # API & AI turn throttling
│   ├── routes/                 # Domain-grouped Express routers (/v1/*)
│   ├── controllers/            # Request validation & response formatting
│   ├── services/               # Business logic, EOB/visit brief builders, WebRTC tokens
│   ├── sockets/                # Real-time WebSocket proxy for WS /v1/ai/voice/stream
│   ├── app.js
│   └── server.js
└── package.json
```

---

## 3. REST & WebSocket API Contract (`/v1`)

All authenticated routes require `Authorization: Bearer <jwt>` and an optional `X-Profile-Id` header for family profile switching.

| Domain | Endpoints | Frontend Screens |
|---|---|---|
| **Public & Health** | `GET /v1/public/health`, `POST /v1/support/tickets` | `01` Landing, `14` Help & Support |
| **Auth & Onboarding** | `POST /v1/auth/register`, `POST /v1/auth/login`, `POST /v1/auth/oauth`, `PUT /v1/onboarding/preferences` | `02` Auth & Onboarding (`/login`, `/signup`, `/welcome`, `/health-information`, `/consent`) |
| **Dashboard & Timeline** | `GET /v1/dashboard/summary`, `GET /v1/timeline`, `GET /v1/timeline/:id` | `03` Dashboard, `06` Health Timeline |
| **AI Voice, Chat & Vision** | `WS /v1/ai/voice/stream`, `POST /v1/ai/agent/turn`, `POST /v1/ai/visual-check/analyze`, `GET /v1/ai/memory` | `04` Voice/Chat Assistant, `05` Visual Check |
| **Knowledge & Symptoms** | `GET /v1/knowledge/articles`, `POST /v1/symptoms/checkins` | `07` Knowledge Library, `15` Symptom Check-In |
| **Visit Summary & Sharing** | `POST /v1/visits/:visitId/summarize`, `PATCH /v1/visits/:visitId/questions`, `POST /v1/visits/:visitId/share-links`, `DELETE /v1/share-links/:id` | `09` Visit Summary, `33` Shareable Visit Link |
| **Appointments & Telehealth** | `GET/POST /v1/appointments`, `GET/PUT /v1/visits/:visitId/intake`, `POST /v1/telehealth/:visitId/token`, `GET/POST /v1/care-team` | `12` Care Team, `17` Appointments, `35` Telehealth, `36` Pre-Visit Intake |
| **Medications & Clinical Care** | `GET/POST/PATCH /v1/medications/logs`, `GET/POST /v1/prescriptions/refills`, `GET/POST /v1/daily-care`, `GET/POST /v1/allergies`, `GET/POST /v1/immunizations`, `GET/POST /v1/preventive/screenings` | `11` Medications, `24` Vaccinations, `25` Allergies, `26` Daily Care, `31` Screenings, `34` Refills |
| **Records, Labs & Insurance** | `GET/POST /v1/documents`, `GET/POST /v1/labs/results`, `GET/PUT /v1/me/emergency-id`, `GET/POST /v1/insurance/claims` | `19` Document Vault, `20` Insurance, `21` Emergency ID, `23` Lab Results |
| **Wellness & Wearables** | `GET /v1/wellness/insights`, `GET/POST /v1/devices`, `POST /v1/devices/:id/sync`, `GET/POST /v1/wellness/nutrition`, `GET/POST /v1/wellness/sleep`, `GET/POST /v1/wellness/activity`, `GET/POST /v1/wellness/mindfulness` | `16` Insights, `22` Devices, `27` Nutrition, `28` Sleep, `29` Activity, `30` Mindfulness |
| **Settings, Billing & Caregivers** | `GET/PUT /v1/me/settings`, `GET/POST /v1/family/profiles`, `GET/POST/PATCH/DELETE /v1/caregivers`, `GET/POST /v1/billing/subscription`, `GET/PATCH /v1/notifications` | `08` Settings & Privacy, `10` Care Alerts, `13` Billing, `18` Family Profiles, `32` Caregivers |

---

## 4. Agentic AI Engine (`ai-engine/`)

### 4.1 7-Node LangGraph Workflow

```mermaid
flowchart LR
    Intake["1. intake_router (Voice / Text / Image)"] --> Memory["2. memory_context_node"]
    Memory --> Vision["3. vision_analysis_node (if image attached)"]
    Memory --> RAG["4. rag_knowledge_node"]
    Vision --> Tools["5. tool_executor_node (MCP)"]
    RAG --> Tools
    Tools --> Safety["6. safety_guardrail_node"]
    Safety --> Synth["7. response_synthesizer_node"]
```

1. **`intake_router`**: Classifies input modality (audio stream via STT, text turn, or uploaded symptom photo) and extracts user intent (`symptom_checkin`, `visual_compare`, `visit_summary`, `record_qa`, `care_log`).
2. **`memory_context_node`**: Loads active `FamilyProfile` context (allergies, active focus, recent timeline entries, wearable sleep/HRV if permitted).
3. **`vision_analysis_node`**: Analyzes daylight photos for descriptive visual attributes only (surface dryness, redness, border characteristics, lighting quality) — strictly non-diagnostic.
4. **`rag_knowledge_node`**: Retrieves clinician-reviewed plain-language articles from the vector store (`medivoice-knowledge-mcp`) with source grounding.
5. **`tool_executor_node`**: Invokes 4 scoped MCP tool servers:
   - `medivoice-chart-mcp`: Read/append medications, labs, allergies, daily care logs.
   - `medivoice-actions-mcp`: Create symptom check-ins, refill reminders, or hydration/meal logs.
   - `medivoice-visits-mcp`: Build pre-appointment visit briefs and manage question checklists.
   - `medivoice-knowledge-mcp`: Query plain-language health literacy guides.
6. **`safety_guardrail_node`**: Enforces clinical safety boundaries:
   - Blocks diagnostic claims or prescription dosages.
   - Detects red-flag symptoms (chest pain, shortness of breath, high fever, anaphylaxis/swelling, crisis cues) and injects urgent care/911/988 escalation guidance.
7. **`response_synthesizer_node`**: Returns structured JSON `{ replyText, badge, quickReplies, contextUpdates, safetyBanner, audioStream }` to the frontend and TTS engine.

---

## 5. Recommended Step-by-Step Build Plan for Backend & AI Engine

1. **Phase 1 — Core Backend & Auth (`backend/`)**: Initialize Express + PostgreSQL (Prisma) or MongoDB (Mongoose), JWT auth, `FamilyProfile` middleware, and `/v1/me/settings` + `/v1/family/profiles`.
2. **Phase 2 — Clinical Records & Vault (`backend/`)**: Implement encrypted S3/MinIO uploads for Visual Check photos and Document Vault PDFs, plus CRUD APIs for Medications, Labs, Allergies, Vaccinations, Appointments, and Visit Summaries.
3. **Phase 3 — LangGraph & RAG (`ai-engine/`)**: Build the 7-node LangGraph graph, ingest the Knowledge Library markdown guides into the vector store, and expose `POST /v1/ai/agent/turn` and `POST /v1/ai/visual-check/analyze`.
4. **Phase 4 — Real-Time Voice & Telehealth (`backend/sockets` + `ai-engine/`)**: Wire `WS /v1/ai/voice/stream` (streaming STT → LangGraph → TTS) and WebRTC room tokens (`POST /v1/telehealth/:visitId/token`).
5. **Phase 5 — Connect Frontend Services (`frontend/src/services/`)**: Replace local React state defaults with typed API clients in `frontend/src/services/` and connect `AuthContext` / `ProfileContext`.
