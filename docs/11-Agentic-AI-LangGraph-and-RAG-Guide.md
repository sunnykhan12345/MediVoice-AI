# MediVoice AI — Phase 3: Agentic AI, LangGraph, RAG & File-to-File Workflow Guide

This guide explains **file by file** and **section by section** how Phase 3 works — from the moment a request hits the Express backend (`backend/`) to how the **7-node LangGraph workflow**, **RAG Knowledge Vector Store**, **4 MCP Tool Servers**, and **Safety Guardrails** inside `ai-engine/` process it and return a grounded response.

---

## 1. Complete Request Flow (End-to-End)

```mermaid
sequenceDiagram
    participant Client as Frontend / API Client
    participant Route as backend/src/routes/aiRoutes.js
    participant Auth as authMiddleware + profileMiddleware
    participant Ctrl as backend/src/controllers/aiController.js
    participant DB as MongoDB Atlas (Allergy, Medication, LabResult, VisualCheck, Conversation)
    participant AIApp as ai-engine/src/app.js (:8000)
    participant Graph as ai-engine/src/graph/workflow.js (7-Node LangGraph)
    participant RAG as ai-engine/src/rag/vectorStore.js
    participant MCP as ai-engine/src/mcp/toolServers.js

    Client->>Route: POST /v1/ai/agent/turn (JWT + X-Profile-Id + message)
    Route->>Auth: requireAuth() + attachFamilyProfile()
    Auth->>Ctrl: req.user + req.familyProfile + req.profileId
    Ctrl->>DB: Load Allergies, Medications, Labs, VisualCheck
    Ctrl->>AIApp: POST http://localhost:8000/agent/turn
    AIApp->>Graph: compiledWorkflow.invoke(inputState)
    Graph->>Graph: 1. intake_router
    Graph->>Graph: 2. memory_context_node
    alt hasVisualAttachment === true
        Graph->>Graph: 3. vision_analysis_node
    end
    Graph->>RAG: 4. rag_knowledge_node (TF-IDF Cosine Search)
    Graph->>MCP: 5. tool_executor_node (4 MCP Servers)
    Graph->>Graph: 6. safety_guardrail_node (Non-diagnostic + 911/988)
    Graph->>Graph: 7. response_synthesizer_node
    Graph-->>AIApp: finalResponse
    AIApp-->>Ctrl: JSON { replyText, badge, citations, safety, graphTrace, ... }
    Ctrl->>DB: Save user + assistant turns to Conversation
    Ctrl-->>Client: 200 OK { conversationId, ...aiResult }
```

---

## 2. File-by-File Map (Backend + AI Engine)

### A. Backend Files (`backend/`)

| Order | File | Exact Role in the Flow |
|---|---|---|
| 1 | [backend/src/routes/index.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/backend/src/routes/index.js) | Mounts `/v1/ai` → `aiRoutes` and `/v1/knowledge` → `knowledgeRoutes`. |
| 2 | [backend/src/routes/aiRoutes.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/backend/src/routes/aiRoutes.js) | Protects every `/v1/ai/*` endpoint with `requireAuth` (JWT check) and `attachFamilyProfile` (`X-Profile-Id` household isolation), then forwards to `aiController`. |
| 3 | [backend/src/routes/knowledgeRoutes.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/backend/src/routes/knowledgeRoutes.js) | Protects `/v1/knowledge/articles` and `/v1/knowledge/search` with `requireAuth` and proxies to `ai-engine`. |
| 4 | [backend/src/controllers/aiController.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/backend/src/controllers/aiController.js) | **The Bridge:** Loads the user's active profile clinical data (`Allergy`, `Medication`, `LabResult`, `VisualCheck`) from MongoDB Atlas (`loadProfileClinicalContext`), sends it to `ai-engine` via `callAiEngine`, saves the conversation turns in MongoDB `Conversation`, or updates `VisualCheck.status = "analyzed"`. |
| 5 | [backend/src/models/Conversation.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/backend/src/models/Conversation.js) | MongoDB schema storing each `Conversation` scoped by `ownerId` + `profileId`, with an array of `turns` (`user` / `assistant`, `modality`, `badge`, `citations`, `visualCheckId`). |

### B. AI Engine Files (`ai-engine/`)

| Order | File | Exact Role in the Flow |
|---|---|---|
| 1 | [ai-engine/src/server.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/server.js) | Startup entry point: runs `ingestKnowledgeBase({ persist: true })` so all 6 markdown guides are indexed into memory and `data/vector-index.json`, then starts Express on `PORT=8000`. |
| 2 | [ai-engine/src/app.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/app.js) | Exposes HTTP routes: `GET /health`, `POST /rag/ingest`, `GET /rag/articles`, `GET /rag/search`, `POST /agent/turn`, and `POST /visual-check/analyze`. |
| 3 | [ai-engine/src/rag/ingest.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/rag/ingest.js) | Reads every `.md` file in `ai-engine/knowledge/`, parses YAML frontmatter (`id`, `title`, `category`, `readTime`, `reviewedBy`), splits the markdown by `## ` headings into searchable chunks, and indexes them into `vectorStore`. |
| 4 | [ai-engine/src/rag/vectorStore.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/rag/vectorStore.js) | Implements `KnowledgeVectorStore`: tokenizes text, strips stop words, calculates **TF-IDF weights**, and runs **Cosine Similarity** search to return the top `k` relevant chunks with scores. |
| 5 | [ai-engine/src/graph/state.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/graph/state.js) | Defines `MediVoiceGraphState` using LangGraph's `Annotation.Root(...)` — the shared memory object passed from node 1 through node 7. |
| 6 | [ai-engine/src/graph/nodes.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/graph/nodes.js) | Implements all **7 Agentic AI nodes** (`intakeRouterNode`, `memoryContextNode`, `visionAnalysisNode`, `ragKnowledgeNode`, `toolExecutorNode`, `safetyGuardrailNode`, `responseSynthesizerNode`). |
| 7 | [ai-engine/src/graph/workflow.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/graph/workflow.js) | Connects the 7 nodes in LangGraph (`StateGraph`), defines the conditional branch (`routeAfterMemory`), compiles `compiledWorkflow`, and exports `runAgentTurn`. |
| 8 | [ai-engine/src/mcp/toolServers.js](file:///c:/Users/PMLS/Desktop/MediVoice%20-AI/ai-engine/src/mcp/toolServers.js) | Implements the 4 scoped MCP-style tool servers (`medivoice-chart-mcp`, `medivoice-actions-mcp`, `medivoice-visits-mcp`, `medivoice-knowledge-mcp`) called by Node 5. |

---

## 3. Word-by-Word Breakdown of Every Agentic AI Section

### Section 1: What is LangGraph State (`state.js`)?
Think of `MediVoiceGraphState` as a **shared clipboard** handed from one specialist node to the next:
- **Inputs placed on the clipboard at the start**:
  - `message`: What the user said or typed.
  - `modality`: `"voice"`, `"text"`, or `"visual"`.
  - `sessionId`: MongoDB `Conversation._id` (if continuing an existing chat).
  - `profileContext`: Real clinical snapshot from MongoDB (`profileName`, `primaryFocus`, `allergies`, `medications`, `labs`).
  - `visualAttachment`: Optional photo metadata (`title`, `bodyArea`, `lightingQuality`, `notes`).
- **Fields filled step-by-step by the 7 nodes**:
  - `intent` (Node 1) → `hasVisualAttachment` (Node 1) → `contextSummary` (Node 2) → `visualObservation` (Node 3, if photo attached) → `ragHits` (Node 4) → `toolOutputs` (Node 5) → `safetyAssessment` (Node 6) → `finalResponse` (Node 7).
- **`executedNodes` reducer**: `(prev, next) => [...(prev || []), ...(next || [])]`. Every node appends its name here so `graphTrace` proves the exact path taken!

---

### Section 2: How the 7 LangGraph Nodes Work (`nodes.js` & `workflow.js`)

#### Node 1 — `intake_router` (`intakeRouterNode`)
- **Purpose:** Understands *what kind of request* arrived and whether visual analysis is needed.
- **Logic:**
  - Checks `hasVisual = Boolean(state.visualAttachment)`.
  - Scans `state.message` to classify `intent`:
    - `"visual_check"` if a photo is attached or words like `photo`, `image`, `rash`, `patch`, `skin`, `forearm` appear.
    - `"visit_prep"` if words like `summary`, `visit`, `doctor`, `appointment`, `question` appear.
    - `"lab_qa"` if words like `lab`, `a1c`, `cholesterol`, `vitamin`, `report` appear.
    - `"symptom_checkin"` if words like `cough`, `throat`, `fever`, `pain`, `symptom`, `detergent`, `allergy` appear.
    - Otherwise `"general_guidance"`.

#### Node 2 — `memory_context_node` (`memoryContextNode`)
- **Purpose:** Extracts clean, structured personal clinical memory so downstream nodes know *who* this profile is.
- **Logic:** Reads `state.profileContext` (hydrated from MongoDB in `aiController.js`) and normalizes:
  - `profileName` (e.g., `"Maya Patel"`)
  - `primaryFocus` (e.g., `"Respiratory & seasonal allergies"`)
  - `allergyLabels` (e.g., `["Penicillin", "Pollen"]`)
  - `medicationNames` (e.g., `["Cetirizine 10mg"]`)
  - `labCount` (number of recent lab biomarkers)

#### Conditional Branch — `routeAfterMemory(state)` in `workflow.js`
- Right after Node 2, LangGraph runs `routeAfterMemory`:
  - If `state.hasVisualAttachment === true` → routes to **`vision_analysis_node`** (Node 3).
  - If `state.hasVisualAttachment === false` → skips Node 3 and goes directly to **`rag_knowledge_node`** (Node 4).

#### Node 3 — `vision_analysis_node` (`visionAnalysisNode`)
- **Purpose:** Produces **descriptive, strictly non-diagnostic** visual observations for a photo or visual check.
- **Logic:**
  - Reads `bodyArea`, `lightingQuality`, and user/attachment notes.
  - Checks for topical/contact cues (`detergent`, `soap`, `lotion`, `sleeve`, `fragrance`, `dry`).
  - Produces structured `visualObservation`:
    - `surface`: e.g., `"Mild surface dryness with faint localized redness"`
    - `appearance`: checks whether lighting (`daylight` vs `low_light`) is clear enough for 24–48h comparison
    - `borders`: localized description without diagnostic claims
    - `clinicalFlags`: warning signs to watch for (`rapid spread, blistering, warmth, oozing, or fever`).

#### Node 4 — `rag_knowledge_node` (`ragKnowledgeNode`) + How RAG Math Works (`vectorStore.js`)
- **Purpose:** Prevents hallucinated medical advice by retrieving exact clinician-reviewed chunks from `ai-engine/knowledge/*.md`.
- **How `KnowledgeVectorStore` works word by word:**
  1. **Chunking (`ingest.js`)**: Splits each `.md` guide at every `## ` section header so `"Seasonal Allergy vs. Viral Cough"` becomes 4 focused chunks (`intro`, `Common Pattern Differences`, `Practical Comfort Measures`, `When to Seek Timely Care`) — **19 chunks total across 6 guides**.
  2. **Tokenization (`tokenize`)**: Lowercases text, strips punctuation, splits on whitespace, and removes common stop words (`the`, `and`, `for`, `with`, etc.).
  3. **TF-IDF Weighting (`buildTermVector`)**:
     - **TF (Term Frequency):** $1 + \ln(\text{count in chunk})$ — rewards terms appearing in a chunk.
     - **IDF (Inverse Document Frequency):** $\ln(1 + \frac{N}{df})$ — rewards specific clinical terms (`hemoglobin`, `detergent`, `cough`, `a1c`) over generic words.
  4. **Cosine Similarity (`cosineSimilarity`)**: Measures the angle between the user's query vector and every chunk vector, returning the **top 3 highest-scoring chunks** in `state.ragHits`.

#### Node 5 — `tool_executor_node` (`toolExecutorNode`) + The 4 MCP Tool Servers (`toolServers.js`)
- **Purpose:** Runs 4 scoped **Model Context Protocol (MCP)** tool servers so the assistant can inspect records and suggest structured next steps without direct database mutation leaks:
  1. **`medivoice-chart-mcp`**: Summarizes active medication count, active allergy names, and recent lab count from `profileContext`.
  2. **`medivoice-actions-mcp`**: Recommends direct in-app action buttons (`Save Symptom Check-In` → `/healthcare/symptoms`, `Update Daily Care Log` → `/healthcare/daily-care`, `Open Medication Tracker` → `/healthcare/medications`, or `Open Visit Summary` → `/assistant/summary`).
  3. **`medivoice-visits-mcp`**: Generates relevant doctor questions (e.g., detergent/skin redness, bedroom humidity/dry cough, or lab reference trends) ready to save to `VisitSummary`.
  4. **`medivoice-knowledge-mcp`**: Formats RAG hits into clean citations (`articleId`, `title`, `section`, `reviewedBy`, `score`).

#### Node 6 — `safety_guardrail_node` (`safetyGuardrailNode`)
- **Purpose:** Enforces MediVoice AI's clinical safety contract on every single turn:
  - Scans `message` + `visualAttachment.notes` against `RED_FLAG_RULES`:
    - **`emergency_911`**: `chest pain`, `chest tightness`, `cannot breathe`, `shortness of breath`, `blue lips`, `anaphylaxis`, `throat swelling`, `facial swelling` → injects immediate **911 emergency guidance**.
    - **`crisis_988`**: self-harm / crisis keywords → injects **988 crisis helpline guidance**.
    - **`urgent_care`**: `high fever`, `103`/`104`, `confusion`, `blistering`, `spreading rapidly`, `oozing` → injects **prompt urgent-care evaluation** notice.
  - Always sets `nonDiagnosticEnforced: true` and includes the informational-support notice.

#### Node 7 — `response_synthesizer_node` (`responseSynthesizerNode`)
- **Purpose:** Combines outputs from all previous nodes into one clean JSON payload for the backend & frontend:
  - `replyText`: Emergency banner (if `redFlag`) + visual tracking summary (if attached) + grounded RAG excerpt + active profile allergies/medications checked.
  - `badge`: `"Urgent Care Escalation"`, `"Visual & Context Grounded"`, or `"RAG Grounded Guidance"`.
  - `citations`: Exact Knowledge Library sources + reviewers.
  - `recommendedQuestions` & `suggestedActions`: From the MCP tool servers.
  - `quickReplies`: Context-aware follow-up chips.
  - `graphTrace`: Exact list of executed LangGraph nodes.

---

## 4. Real Trace Examples

### Example A: Voice/Text Symptom Turn (`POST /v1/ai/agent/turn`)
- **Input:** `"I have a dry cough in the evening and switched laundry detergent recently."` (Profile: Maya Patel, Allergy: `Pollen`, Medication: `Cetirizine 10mg`)
- **Executed Graph Trace (6 nodes):**
  `intake_router` → `memory_context_node` → `rag_knowledge_node` → `tool_executor_node` → `safety_guardrail_node` → `response_synthesizer_node`
- **Result:** Retrieves `Seasonal Allergy vs. Viral Cough` & `Skin Redness & Contact Irritants`, checks `Pollen` allergy, adds detergent/humidity doctor questions, and saves both turns in MongoDB `Conversation`.

### Example B: Visual Check Analysis (`POST /v1/ai/visual-check/analyze`)
- **Input:** `visualCheckId` (uploaded & AES-256-GCM encrypted in Phase 2) + `"Mild redness after switching to scented laundry detergent"`
- **Executed Graph Trace (all 7 nodes):**
  `intake_router` → `memory_context_node` → `vision_analysis_node` → `rag_knowledge_node` → `tool_executor_node` → `safety_guardrail_node` → `response_synthesizer_node`
- **Result:** Updates the MongoDB `VisualCheck` document to `status: "analyzed"` with structured `observations` and `clinicalFlags`.

### Example C: Emergency Red-Flag Input
- **Input:** `"I am having sudden chest pain and shortness of breath right now."`
- **Node 6 (`safety_guardrail_node`) Triggered:** `redFlag: true`, `emergencyLevel: "emergency_911"`, `badge: "Urgent Care Escalation"`, prepending 911 emergency care instructions at the top of `replyText`.

---

## 5. Quick Verification Commands

```powershell
# 1. Re-index Knowledge Library markdown guides into vector-index.json
cd ai-engine
npm run ingest

# 2. Run standalone AI Engine tests (RAG + 7-node LangGraph + Safety)
npm test

# 3. Run full Backend + AI Engine + MongoDB + Cloudinary tests
cd ..\backend
npm test
```
