# MediVoice AI — Complete Step-by-Step Manual Testing Walkthrough

This guide walks you through testing **every feature of MediVoice AI manually** from start to finish in your browser, beginning from **Sign Up** all the way through **Visual Check (Photo Upload)**, **Voice/Text AI**, **Visit Summaries**, **Document Vault**, **Family Profiles**, **Telehealth**, and **Sign Out / Re-Login**.

---

## Before You Start: Check All 3 Services Are Running

Make sure all 3 terminals are running on your machine:

| Service | Folder | Command | Check URL in Browser |
|---|---|---|---|
| **1. AI Engine** | `ai-engine/` | `npm start` | `http://localhost:8000/health` (should show `"ok": true`) |
| **2. Backend API** | `backend/` | `npm start` | `http://localhost:5000/v1/public/health` (should show `"state": "connected"` and `"provider": "cloudinary"`) |
| **3. Frontend App** | `frontend/` | `npm run dev` *(or `npm run build` then `npm start`)* | `http://localhost:3000` |

> **Tip:** Open Chrome in an **Incognito Window** (`Ctrl + Shift + N`) and press **F12** to open **DevTools → Network & Console** so you can verify zero red console errors and confirm `200` / `201` API responses as you test.

---

## Step 1: Landing Page (`http://localhost:3000/`)

1. Open `http://localhost:3000/` in your browser.
2. Inspect the interactive **MediVoice Console** preview on the landing page:
   - Click the tabs (`Overview`, `Voice Assistant`, `Visual Check`, `History`, `Privacy`).
   - Toggle `Listening` / `Paused`.
3. Click **Get Started** (or **Create Account** / **Sign Up**) to go to `/signup`.

**What to verify:**
- Page loads cleanly with no console errors.
- Clicking Get Started navigates to `http://localhost:3000/signup`.

---

## Step 2: Create a New Account (`http://localhost:3000/signup`)

### Step 2A — Account Details (Step 1 of 2)
1. Confirm you are on the **Create Account** tab at `http://localhost:3000/signup`.
2. Fill in the form:
   - **Full Name:** `Maya QA`
   - **Email Address:** use a fresh email each test, e.g. `maya.qa1@medivoice.local`
   - **Password:** `StrongPassword123!` *(must be at least 8 characters)*
3. Click **Continue to Preferences**.

### Step 2B — Choose Your Mode (Step 2 of 2)
1. Select **Full Multimodal** *(or `Voice & Text` / `Text Only`)*.
2. Click **Enter MediVoice Workspace**.

**What to verify:**
- Network tab shows `POST http://localhost:5000/v1/auth/register` returning **HTTP 201**.
- Browser automatically redirects to **`http://localhost:3000/welcome`**.

---

## Step 3: 3-Step Guided Onboarding

### Step 3A — Welcome (`http://localhost:3000/welcome`)
1. Confirm badge says `Step 1 of 3 • Welcome`.
2. Choose **Full Multimodal** (recommended).
3. Click **Continue**.
   - **Verify:** `PUT /v1/onboarding/preferences` returns **HTTP 200** and browser moves to `/health-information`.

### Step 3B — Baseline Health Context (`http://localhost:3000/health-information`)
1. Confirm badge says `Step 2 of 3 • Health Context`.
2. Enter or keep:
   - **Primary Health Focus:** `Respiratory & Skin`
   - **Known Allergies or Sensitivities:** `Penicillin, Latex`
   - **Voice Language:** `English (US)`
3. Click **Continue**.
   - **Verify:** `PUT /v1/onboarding/preferences` returns **HTTP 200** and browser moves to `/consent`.

### Step 3C — Privacy & Safety Consent (`http://localhost:3000/consent`)
1. Confirm badge says `Step 3 of 3 • Privacy & Safety`.
2. Ensure both checkboxes are checked:
   - *"I understand MediVoice AI offers informational guidance only and not medical diagnosis."*
   - *"Save my encrypted session summaries and photos in my private Health Timeline..."*
3. Click **Enter Member Workspace**.
   - **Verify:** `PUT /v1/onboarding/preferences` returns **HTTP 200** and browser lands on **`http://localhost:3000/dashboard`**.

---

## Step 4: Member Dashboard (`http://localhost:3000/dashboard`)

1. Look at the **left sidebar bottom**:
   - It should display your name (**`Maya QA`**) and **`PLUS Plan`** (NOT `Preview Mode` / `Sign In for Live Sync`).
2. Look at the **top header**:
   - You should see the **Active family profile** dropdown showing `Maya QA (self)`.
3. Look at the **Quick Actions** cards (`Start Voice Session`, `Describe Symptoms`, `Upload Health Image`).

**What to verify:**
- Dashboard greeting uses your signed-in name.
- No `401` errors in Network tab.

---

## Step 5: Symptom Check-In (`http://localhost:3000/healthcare/symptoms`)

1. From the dashboard click **Describe Symptoms** (or open **AI Assistant & Visits → Symptom Check-In** in the sidebar).
2. Select:
   - **1. What are you checking?** → e.g. `Skin or Rash`
   - **2. How long has it lasted?** → e.g. `1–3 days`
   - **3. Comfort level** → e.g. `Mild`
   - Add an optional note, e.g. `Red dry patch on left forearm after new laundry detergent`.
3. Click **Attach Symptom Photo** (or go directly to `/assistant/image-analysis`).

**What to verify:**
- Navigates to `http://localhost:3000/assistant/image-analysis` with `area` and `note` pre-filled in the Visual Check fields.

---

## Step 6: Visual Check — Upload & Analyze Photo (`http://localhost:3000/assistant/image-analysis`)

1. On `http://localhost:3000/assistant/image-analysis`:
   - If you have not uploaded any photo yet, the preview area displays **"No symptom photo uploaded yet"** with an **Upload Photo** button.
2. Fill in the context fields before uploading (under **Add a follow-up photo**):
   - **Body Area:** e.g. `Left Forearm` (or `Right Knee` / `Throat` — whatever matches your photo)
   - **Lighting:** `Daylight` (or `Indoor` / `Low Light`)
   - **Context Note (optional):** e.g. `Itchy dry patch after using new soap`
3. Upload a real image (`.jpg`, `.png`, `.webp`, `.heic`, max 10 MB) in any of these 3 ways:
   - Click **Upload Photo** in the top-right header, OR
   - Click **Choose File** in the **Add a follow-up photo** card, OR
   - **Drag and drop** an image file directly onto the **Add a follow-up photo** card.
4. Wait 1–3 seconds while the overlay shows `Encrypting & analyzing photo...`.
5. **Check what updates on screen:**
   - The **actual photo** you uploaded renders inside the **Visual Inspection** box.
   - Status badge updates to **`Encrypted in Vault & Analyzed`**.
   - File name, current date, selected lighting, and actual file size appear below the image.
   - The right-hand **Observations** panel updates dynamically from the AI analysis (Surface, Appearance, Borders, Body Area / Context Note, and **SUGGESTED FOLLOW-UP** question).
   - **Saved Visual Checks (1)** list appears below with your photo's title, body area, date, size, and `Analyzed` badge.
6. **Test Persistence Across Reload:**
   - Press **F5** (refresh the page).
   - **Verify:** Your uploaded photo is decrypted from the vault (`GET /v1/ai/visual-check/:id/image`) and **still displays** with its saved observations.
7. **Test Switching & Deleting (optional):**
   - Upload a second photo, click between the two items in **Saved Visual Checks**, and verify the preview and observations switch.
   - Click the **Trash** icon on one item to test deleting it (`DELETE /v1/ai/visual-check/:id`).
8. Click **Discuss in Voice Assistant** in the Observations panel.

**Network checks for Step 6:**
- `POST /v1/ai/visual-check/upload` → **HTTP 201**
- `POST /v1/ai/visual-check/analyze` → **HTTP 200**
- `GET /v1/ai/visual-check/:id/image` → **HTTP 200** (`image/png` or `image/jpeg`)

---

## Step 7: Voice Assistant & Text Chat (`http://localhost:3000/assistant/voice` & `/assistant/chat`)

1. From **Visual Check**, clicking **Discuss in Voice Assistant** takes you to `http://localhost:3000/assistant/voice`.
2. Notice the **Linked Visual Check** banner/toggle in the right rail if you uploaded a photo in Step 6.
3. **Test Text Turn:**
   - Type: `"I have a dry cough in the evening after changing detergent. What should I mention to my doctor?"`
   - Click **Send**.
   - **Verify:** `POST /v1/ai/agent/turn` returns **HTTP 200** with an AI response, **Source:** citation pills, quick-reply chips, and the non-diagnostic safety banner.
4. **Test Real-Time Voice (optional if mic is connected):**
   - Click the **Microphone / Tap to Speak** button, speak a short question, and stop recording.
   - **Verify:** WebSocket `WS /v1/ai/voice/stream` transcribes and plays back the spoken AI reply.
5. **Test Emergency Safety Guardrail:**
   - Send: `"I am having sudden chest pain and shortness of breath."`
   - **Verify:** Response displays **`Urgent Care Escalation`** badge and immediate 911 emergency guidance.
6. **Test Text-Only Mode:**
   - Open `http://localhost:3000/assistant/chat` from the sidebar (**AI Assistant & Visits → Text Chat**) and send a follow-up question.
7. Click **Save Summary** on the Voice/Chat page.
   - **Verify:** `POST /v1/visits` returns **HTTP 201** and shows **Summary Saved**.

---

## Step 8: Visit Summary & Shareable Visit Link

### Step 8A — Visit Summary (`http://localhost:3000/assistant/summary`)
1. Open **AI Assistant & Visits → Visit Summary** (`http://localhost:3000/assistant/summary`).
2. **Verify:**
   - Your saved visit summary, AI conversation takeaways, and linked visual check photo appear.
   - Add a custom clinician question (e.g., `"Could this be contact dermatitis from detergent?"`), check/uncheck a question, and refresh (`F5`) to confirm persistence (`PATCH /v1/visits/:id/questions`).
3. Click **Create Share Link** (or navigate to `/assistant/share-link`).

### Step 8B — Shareable Visit Link (`http://localhost:3000/assistant/share-link`)
1. Open **AI Assistant & Visits → Shareable Visit Link** (`http://localhost:3000/assistant/share-link`).
2. Click **New Share Link** (or **Create First Share Link**) to generate a read-only clinician brief link (`POST /v1/visits/:id/share-links` → **HTTP 201**).
3. Copy the public URL (`/v1/public/shared-visits/<token>`) and open it in a new tab:
   - **Verify:** It returns the read-only visit summary JSON without requiring login.
4. Click **Revoke Link** (`DELETE /v1/visits/:id/share-links/:linkId`), then open the same public URL again:
   - **Verify:** It returns **HTTP 410** (`expired or revoked`).

---

## Step 9: Health Timeline & Knowledge Library

### Step 9A — Health Timeline (`http://localhost:3000/history`)
1. Open **Health Timeline** (`http://localhost:3000/history`).
2. Test the filter pills (`All`, `Voice`, `Visual`, `Text`) and search bar.
3. **Verify:** Your conversations from Step 7 and latest visual check from Step 6 appear.

### Step 9B — Knowledge Library (`http://localhost:3000/assistant/knowledge`)
1. Open **Knowledge Library** (`http://localhost:3000/assistant/knowledge`).
2. Search for `cough` or `skin` or `A1c`.
3. Click different guide cards.
4. **Verify:** `GET /v1/knowledge/articles` returns **HTTP 200** and the reader pane updates with plain-language guides.

---

## Step 10: Encrypted Document Vault (`http://localhost:3000/documents`)

1. Open **Records & Safety → Document Vault** (`http://localhost:3000/documents`).
2. Click **Upload File** and select a sample **PDF** or **image** (`.pdf`, `.jpg`, `.png`).
3. **Verify:**
   - `POST /v1/documents/upload` returns **HTTP 201**.
   - The new document appears in the list with `Encrypted (cloudinary)` (or active storage provider).
4. Press **F5** to reload the page and confirm the uploaded document persists from MongoDB.

---

## Step 11: Medications & Telehealth

### Step 11A — Medications (`http://localhost:3000/healthcare/medications`)
1. Open **Care & Clinical → Medications** (`http://localhost:3000/healthcare/medications`).
2. Add a medication, e.g. `Vitamin C 500mg`, and click **Add Item** (`POST /v1/medications` → **HTTP 201**).
3. Check its checkbox to mark it taken today (`PATCH /v1/medications/:id/log` → **HTTP 200**).
4. Press **F5** to reload the page and verify `Vitamin C 500mg` remains checked.

### Step 11B — Telehealth Visit (`http://localhost:3000/healthcare/telehealth`)
1. Open **Care & Clinical → Telehealth Visit** (`http://localhost:3000/healthcare/telehealth`).
2. **Verify:**
   - `POST /v1/telehealth/:visitId/token` returns **HTTP 201**.
   - Top badge displays `Encrypted Room • <id>`.
   - Test **Mute**, **Camera**, **Topic checkboxes**, and **Save Notes**.

---

## Step 12: Family Profiles & Household Data Isolation (`http://localhost:3000/profile`)

1. Open **Account & Support → Family Profiles** (`http://localhost:3000/profile`).
2. Add a new family member:
   - **Name:** `Arjun QA`
   - **Relationship:** `Child`
   - Click **Add Profile** (`POST /v1/family/profiles` → **HTTP 201**).
3. Use the **Active family profile** dropdown in the top header to switch to `Arjun QA`:
   - Visit `/assistant/image-analysis`, `/documents`, or `/healthcare/medications`.
   - **Verify:** `Arjun QA` has a clean, isolated profile (does NOT show `Maya QA`'s photos, docs, or medications).
4. Switch back to `Maya QA (self)` in the top header:
   - **Verify:** `Maya QA`'s photos, docs, and medications reappear.

---

## Step 13: Settings, Sign Out & Re-Login (`/settings/privacy` → `/login`)

1. Open **Settings & Privacy** (`http://localhost:3000/settings/privacy`).
2. Confirm your email and full name load from `GET /v1/me/settings` (**HTTP 200**).
3. Toggle **Save session history** (`PUT /v1/me/settings` → **HTTP 200**).
4. Click **Sign Out** in the sidebar bottom (`POST /v1/auth/logout` → **HTTP 200**).
   - **Verify:** Browser redirects to `http://localhost:3000/login`.
5. Sign back in using the email and password you created in **Step 2**.
   - **Verify:** `POST /v1/auth/login` returns **HTTP 200**, redirects to `/dashboard`, and all your saved data (photos, conversations, medications, documents, profiles) is still intact.

---

## Quick Troubleshooting Checklist

| Symptom | What to Check |
|---|---|
| Photo upload shows "Please sign in..." | Complete **Step 2 (Sign Up)** or sign in at `/login` first. |
| Upload returns `400 Unsupported file type` | Use `.jpg`, `.jpeg`, `.png`, `.webp`, or `.heic` (under 10 MB). |
| Observations show `Local metadata mode active` | Add `GEMINI_API_KEY` or `OPENAI_API_KEY` to `ai-engine/.env` and restart `ai-engine`, otherwise local metadata fallback is used intentionally. |
| Changes to frontend code don't appear at `localhost:3000` | If running `next start` (production mode), run `npm run build` inside `frontend/` and restart the frontend server (or use `npm run dev`). |
