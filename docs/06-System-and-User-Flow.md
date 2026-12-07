# MediVoice AI — System & User Flow Documentation

This document maps all **36 Stitch AI screens (`01`–`36`)** to the implemented Next.js App Router structure (`frontend/src/app/`) and describes the end-to-end user, clinical, and multimodal AI flows.

---

## 1. End-to-End Application Flow

```mermaid
flowchart TD
    Landing["01 Landing Page (/)"] -->|Sign Up| Signup["02 Sign Up (/signup or /auth?mode=signup)"]
    Landing -->|Sign In| Login["02 Sign In (/login or /auth?mode=signin)"]
    Landing -->|Help| Help["14 Help & Support (/help-support)"]

    Signup -->|Step 2 / Onboarding| Welcome["Onboarding: Mode (/welcome)"]
    Welcome --> HealthInfo["Onboarding: Health Context (/health-information)"]
    HealthInfo --> Consent["Onboarding: Privacy & Consent (/consent)"]
    Consent --> Dashboard["03 Member Dashboard (/dashboard)"]
    Login --> Dashboard

    Dashboard --> Voice["04 Voice Assistant (/assistant/voice)"]
    Dashboard --> Chat["Text Health Chat (/assistant/chat)"]
    Dashboard --> Visual["05 Visual Check (/assistant/image-analysis)"]
    Dashboard --> Symptoms["15 Symptom Check-In (/healthcare/symptoms)"]
    Dashboard --> Timeline["06 Health Timeline (/history)"]

    Symptoms --> Voice
    Symptoms --> Visual
    Visual --> Voice
    Voice --> Summary["09 Clinician Visit Summary (/assistant/summary)"]
    Timeline --> Summary
    Summary --> ShareLink["33 Shareable Visit Link (/assistant/share-link)"]

    Dashboard --> Appointments["17 Appointments (/healthcare/appointments)"]
    Appointments --> Intake["36 Pre-Visit Intake (/healthcare/pre-visit-intake)"]
    Appointments --> Telehealth["35 Telehealth Video Visit (/healthcare/telehealth)"]
    Intake --> Telehealth
    Telehealth --> Summary
```

---

## 2. Core User Journeys

### Journey A: Discovery, Authentication & Onboarding
1. **Landing Page (`/`)**: User explores MediVoice AI capabilities (Voice AI, Symptom Understanding, Image Understanding, Multimodal Intelligence, Responsible AI) and interactive `MediVoice Console` preview.
2. **Authentication (`/auth`, `/login`, `/signup`)**: User creates an account or signs in via email/password or SSO (Google/Apple). On Sign Up, Step 2 lets the user choose **Full Multimodal**, **Voice & Text**, or **Text Only**.
3. **Guided Onboarding (`/welcome` → `/health-information` → `/consent`)**:
   - `/welcome`: Confirms preferred interaction mode.
   - `/health-information`: Captures primary health focus, known allergies, and preferred voice language.
   - `/consent`: Confirms non-diagnostic informational AI notice and private history storage consent before entering `/dashboard`.

### Journey B: Multimodal Symptom Intake & AI Guidance
1. **Member Dashboard (`/dashboard`)**: Displays 3 quick-start cards (`Start Voice Session`, `Describe Symptoms`, `Upload Health Image`), the active `Respiratory & Skin Check` session, recent conversations, `Visual Context`, and `Context Memory`.
2. **Structured Symptom Check-In (`/healthcare/symptoms`)**: User selects focus area (`Skin or Rash`, `Throat`, `Cough`, `Headache`, `Fatigue`), duration (`Today` to `1+ week`), and comfort level (`Mild`, `Moderate`, `Severe`), then transitions straight to `/assistant/voice` or `/assistant/image-analysis`.
3. **Visual Check (`/assistant/image-analysis`)**: User uploads symptom photos (or switches to the `3D Airway View`) and reviews structured observations (`Surface`, `Appearance`, `Borders`, `Voice Context`) alongside clinician warning signs.
4. **Voice & Text Assistant (`/assistant/voice`, `/assistant/chat`)**: Live voice waveform toggle, multimodal transcript (voice + attached image + quick-reply chips + grounded guidance), live synced context rail, and one-click `Save Summary` / `Open Visit Summary`.

### Journey C: Longitudinal History, Visit Preparation & Telehealth
1. **Health Timeline (`/history`) & Knowledge Library (`/assistant/knowledge`)**: Filterable session history (`All`, `Voice`, `Visual`, `Text`) with key takeaways, plus plain-language clinician-reviewed guides.
2. **Clinician Visit Summary (`/assistant/summary`) & Shareable Visit Link (`/assistant/share-link`)**: Combines symptom logs, attached photos, and an editable doctor question checklist into a copyable brief or revocable read-only clinician link.
3. **Appointments, Pre-Visit Intake & Telehealth (`/healthcare/appointments` → `/healthcare/pre-visit-intake` → `/healthcare/telehealth`)**: Schedule follow-ups, complete pre-visit forms with latest vitals, conduct encrypted video consultations with topic checklists and visit notes, and save post-visit notes back to `/assistant/summary`.

### Journey D: Clinical Records, Wellness & Account Control
- **Care & Records**: Medications (`/healthcare/medications`), Prescription Refills (`/healthcare/refills`), Daily Care (`/healthcare/daily-care`), Care Team (`/healthcare/doctors`), Lab Results (`/labs`), Document Vault (`/documents`), Vaccinations (`/healthcare/vaccinations`), Allergies (`/healthcare/allergies`), Preventive Screenings (`/healthcare/screenings`), Emergency Medical ID (`/healthcare/emergency-id`), Insurance & Claims (`/healthcare/insurance`).
- **Wellness & Wearables**: Wellness Insights (`/reports`), Connected Devices (`/devices`), Nutrition & Hydration (`/nutrition`), Sleep & Recovery (`/sleep`), Activity & Movement (`/activity`), Mindfulness & Stress (`/mindfulness`).
- **Account, Family & Privacy**: Care Alerts (`/notifications`), Family Profiles (`/profile`), Settings & Privacy (`/settings/account`, `/settings/preferences`, `/settings/privacy`), Plan & Billing (`/settings/billing`), Caregiver Permissions (`/settings/caregivers`), Help & Support (`/help-support`).

---

## 3. Complete Screen-to-Route Mapping (Screens `01`–`36`)

| # | Stitch Screen | Primary Route | File Path (`frontend/src/app/...`) |
|---|---|---|---|
| 01 | Landing Page | `/` | `(public)/page.jsx` |
| 02 | Auth & Onboarding | `/auth`, `/login`, `/signup`, `/welcome`, `/health-information`, `/consent` | `(auth)/*`, `(onboarding)/*` |
| 03 | Member Dashboard | `/dashboard` | `(dashboard)/dashboard/page.jsx` |
| 04 | Voice & Multimodal Assistant | `/assistant`, `/assistant/voice`, `/assistant/chat` | `assistant/*` |
| 05 | Visual Health Check | `/assistant/image-analysis` | `assistant/image-analysis/page.jsx` |
| 06 | Health Timeline & History | `/history` | `(dashboard)/history/page.jsx` |
| 07 | Knowledge Library | `/assistant/knowledge` | `assistant/knowledge/page.jsx` |
| 08 | Profile, Settings & Privacy | `/settings/account`, `/settings/preferences`, `/settings/privacy` | `settings/*` |
| 09 | Clinician Visit Summary | `/assistant/summary` | `assistant/summary/page.jsx` |
| 10 | Notifications & Care Alerts | `/notifications` | `(dashboard)/notifications/page.jsx` |
| 11 | Medication & Care Tracker | `/healthcare/medications` | `healthcare/medications/page.jsx` |
| 12 | Care Team & Contacts | `/healthcare/doctors` | `healthcare/doctors/page.jsx` |
| 13 | Billing & Plan Management | `/settings/billing` | `settings/billing/page.jsx` |
| 14 | Help & Emergency Support | `/help-support` | `(public)/help-support/page.jsx` |
| 15 | Symptom Check-In | `/healthcare/symptoms` | `healthcare/symptoms/page.jsx` |
| 16 | Wellness Insights | `/reports` | `(dashboard)/reports/page.jsx` |
| 17 | Appointments | `/healthcare/appointments` | `healthcare/appointments/page.jsx` |
| 18 | Family Profiles | `/profile` | `(dashboard)/profile/page.jsx` |
| 19 | Document Vault | `/documents` | `(dashboard)/documents/page.jsx` |
| 20 | Insurance & Claims | `/healthcare/insurance` | `healthcare/insurance/page.jsx` |
| 21 | Emergency Profile & Medical ID | `/healthcare/emergency-id` | `healthcare/emergency-id/page.jsx` |
| 22 | Connected Devices & Wearables | `/devices` | `(dashboard)/devices/page.jsx` |
| 23 | Lab Results & Biomarkers | `/labs` | `(dashboard)/labs/page.jsx` |
| 24 | Vaccinations & Immunizations | `/healthcare/vaccinations` | `healthcare/vaccinations/page.jsx` |
| 25 | Allergies & Sensitivities | `/healthcare/allergies` | `healthcare/allergies/page.jsx` |
| 26 | Daily Care Checklist | `/healthcare/daily-care` (& `/healthcare/recommendations`) | `healthcare/daily-care/page.jsx` |
| 27 | Nutrition & Hydration Log | `/nutrition` | `(dashboard)/nutrition/page.jsx` |
| 28 | Sleep & Recovery | `/sleep` | `(dashboard)/sleep/page.jsx` |
| 29 | Activity & Movement | `/activity` | `(dashboard)/activity/page.jsx` |
| 30 | Mindfulness & Stress | `/mindfulness` | `(dashboard)/mindfulness/page.jsx` |
| 31 | Preventive Screenings | `/healthcare/screenings` | `healthcare/screenings/page.jsx` |
| 32 | Caregiver & Permissions | `/settings/caregivers` | `settings/caregivers/page.jsx` |
| 33 | Shareable Visit Link | `/assistant/share-link` | `assistant/share-link/page.jsx` |
| 34 | Prescription Refills | `/healthcare/refills` | `healthcare/refills/page.jsx` |
| 35 | Telehealth Video Visit | `/healthcare/telehealth` | `healthcare/telehealth/page.jsx` |
| 36 | Pre-Visit Intake | `/healthcare/pre-visit-intake` | `healthcare/pre-visit-intake/page.jsx` |
