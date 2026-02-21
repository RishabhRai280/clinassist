# 🏥 CAVISTA: Smart EMR & Diagnostic Assistant

**Themes — Category B**  
_A voice-first system that transforms clinician-patient interactions into structured data, diagnoses, and actionable insights — streamlining documentation and improving care quality._

---

## 📌 Current Development Phase

> **Phase 1 (In Progress): Frontend & Backend Foundations**
>
> We are currently building the **complete frontend UI** and will follow it with the **backend API layer** (authentication, database, CRUD operations). All AI/ML features (speech-to-text, summarization, ICD mapping) are **scaffolded in the UI with mock data** and will be integrated in a later phase once the core platform is stable.

| Phase                                 | Scope                                                                                                      | Status          |
| :------------------------------------ | :--------------------------------------------------------------------------------------------------------- | :-------------- |
| **Phase 1 — Frontend**                | All role-based dashboards, pages, components, routing, responsive layouts, design system                   | **In Progress** |
| **Phase 2 — Backend**                 | REST/GraphQL API, database models, authentication & RBAC, session management, EMR data persistence         | **Planned**     |
| **Phase 3 — AI Integration**          | Deepgram Speech-to-Text, GPT-4o / Claude summarization, Suki AI ICD coding, real-time extraction pipelines | **Future**      |
| **Phase 4 — Deployment & Compliance** | HIPAA/GDPR compliance audit, CI/CD, cloud deployment, end-to-end testing                                   | **Future**      |

---

## 🚀 Concept

**CAVISTA** is a voice-first, AI-powered Electronic Medical Record (EMR) system designed to bridge the gap between complex clinician-patient interactions and structured medical documentation. By transforming natural conversation into actionable clinical data, CAVISTA eliminates administrative fatigue and allows doctors to focus on what matters most: **the patient.**

Traditional EMR systems require clinicians to manually input notes, search for diagnosis codes, and write care plans — activities that consume up to 35% of a doctor's workday. CAVISTA automates this pipeline: a clinician speaks naturally during a consultation, and the system transcribes, extracts vitals and symptoms, maps ICD codes, suggests treatments, and generates patient-friendly summaries — all in real time.

---

## ✨ Key Features & Technical Implementation

### 1. 🗣️ Speech-to-Text Engine (Voice-First Documentation)

- **What:** Converts real-time clinician dictation or patient interviews into structured EMR entries.
- **Why:** Documentation currently takes up to 35% of a clinician's day. Voice-to-text integration streamlines note-taking during consultations, ensuring no detail is lost.
- **Planned AI Provider:** Deepgram Nova-3 Medical (configured in Admin Settings page).
- **Current Implementation:** The Active Consultation Room (`/doctor/consultation/[id]`) has a fully built Start/Stop recording UI with a microphone toggle. During this phase, transcription is **simulated** — a `useEffect` interval appends hardcoded clinical sentences every 2 seconds to demonstrate the real-time dictation UX. The actual Deepgram WebSocket integration will replace this mock in Phase 3.

### 2. 🧠 AI-Powered Summarization & Vital Extraction

- **What:** Automatically extracts key vitals (BP, SpO2, Heart Rate, Temperature) and symptoms from free-text notes or voice transcripts.
- **Why:** Manually parsing through hours of notes is inefficient. An AI layer identifies "Clinical Tokens" to populate the dashboard instantly.
- **Planned AI Provider:** GPT-4o / Claude 3.5 Sonnet (configured in Admin Settings page).
- **Current Implementation:** The consultation room displays a mock "AI Extraction" panel labeled "GPT-4o" with hardcoded vitals (`MOCK_VITALS`) and symptoms (`MOCK_SYMPTOMS`). The `AIInsights.tsx` component on the patient side renders warnings and health recommendations from `usePatientData` mock data. The `TriageAlertPanel.tsx` component shows live-style triage alerts with vitals grids — all fed by `useDoctorData` mock data.

### 3. 🏷️ ICD Code Mapping & Suggested Treatments

- **What:** Auto-tags clinical conditions with standard ICD-10 codes and recommends medications or treatment plans.
- **Why:** Standardized coding is essential for billing, audits, and global healthcare compliance. Manual coding is error-prone and time-consuming.
- **Planned AI Provider:** Suki AI (configured via Webhook URL in Admin Settings).
- **Current Implementation:** The consultation room's third panel ("Coding & Plan") displays hardcoded ICD-10 codes (e.g., `R51.9` Headache, `R05.1` Acute Cough) and a mock treatment plan (Acetaminophen 500mg, rest protocol). An "Approve & Save to SOAP" button exists as a placeholder for the future approval workflow.

### 4. 🌍 Patient-Friendly Summaries & Translation

- **What:** Translates complex medical jargon into simplified, actionable recovery plans in the patient's preferred language.
- **Why:** Patient adherence drops when medical instructions are confusing. CAVISTA supports multiple languages (English, Spanish, Hindi, Yoruba) to ensure inclusivity for diverse populations.
- **Current Implementation:** The Patient Care Plan page (`/patient/care-plan`) shows an AI-generated "Physician's Summary" card with plain-language instructions, interactive medication checklists (with click-to-toggle completion tracking), recovery progress bars, and action steps. The Patient Profile page (`/patient/profile`) has a working language selector with 4 languages. Translation logic will be powered by the AI provider in Phase 3.

### 5. 🔌 Integration with Existing EMRs

- **What:** A lightweight plug-in or API-based model for connecting to existing hospital EMR systems (Epic, Cerner, Athenahealth).
- **Why:** Hospitals already have entrenched EMR infrastructure. CAVISTA is designed to augment, not replace, by syncing records and transcripts.
- **Current Implementation:** The Doctor Profile page (`/doctor/profile`) has an EMR Integration Credentials section with a dropdown for Epic/Cerner/Athenahealth/Custom API, endpoint URL, and client ID/secret fields. The History & Sync page (`/doctor/history`) shows a transcript-to-EMR sync workflow with status tracking (Synced/Pending). Actual FHIR API integration will be built in Phase 2–3.

---

## 🎯 Use Cases

| Use Case                                                | Description                                                                                                                             | Current Frontend Status                                                                                                                     |
| :------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| **Faster Documentation During Consultations**           | Clinicians speak naturally; the system auto-generates structured SOAP notes from voice transcripts.                                     | Consultation room with simulated dictation + mock extraction panels built.                                                                  |
| **Telehealth Transcription & Diagnosis Support**        | Integrated video/voice transcription for remote consultations with AI-assisted diagnosis suggestions.                                   | Appointment cards show Telehealth type indicators; consultation room supports the transcription UI.                                         |
| **Emergency Room Triage Documentation**                 | Live AI alerts flag critical vitals (chest pain, high fever, low SpO2) before the doctor enters the room. Priority-based queue sorting. | `TriageAlertPanel` with urgency levels + animated "Live" badge built. Appointments page has priority sorting (Emergency > Urgent > Normal). |
| **Multilingual Support for Diverse Patient Population** | Real-time translation of care plans and medical summaries in English, Spanish, Hindi, and Yoruba.                                       | Language selector on Patient Profile page. Care Plan page shows plain-language summaries.                                                   |
| **Compliance & Audit-Ready Records Generation**         | Every interaction creates a structured, timestamped, traceable record. Admin can view/export full audit logs.                           | Admin Audit page with 5 mock log entries (user actions + system events), Export CSV button, IP/source tracking.                             |

---

## 🏗️ Application Architecture

### Route Structure (Next.js App Router)

CAVISTA uses Next.js App Router with route groups to separate concerns by authentication state and user role:

```
src/app/
├── globals.css              # Design tokens, animations, theme
├── layout.tsx               # Root layout (fonts, metadata)
│
├── (public)/                # Unauthenticated route group
│   ├── layout.tsx           # Minimal public shell
│   ├── page.tsx             # Landing page (hero, features, role portals)
│   ├── login/page.tsx       # Email/password login + prototype nav links
│   └── register/page.tsx    # Registration with role selection (Doctor/Patient)
│
├── admin/                   # System Admin portal
│   ├── layout.tsx           # Admin sidebar (Users, Audit, Settings)
│   ├── users/page.tsx       # User management table (approve/deny/edit)
│   ├── audit/page.tsx       # Compliance & audit log viewer
│   └── settings/page.tsx    # AI provider integration settings
│
├── doctor/                  # Doctor portal
│   ├── layout.tsx           # Doctor sidebar (5 items)
│   ├── page.tsx             # Dashboard (stats, triage alerts, schedule)
│   ├── appointments/page.tsx# Triage queue with priority sorting
│   ├── consultation/[id]/   # ** Core Feature ** Active consultation room
│   ├── directory/page.tsx   # Patient directory with search & filter
│   ├── history/page.tsx     # Transcript history & EMR sync
│   └── profile/page.tsx     # Doctor profile & EMR credentials
│
└── patient/                 # Patient portal
    ├── layout.tsx           # Patient sidebar (4 items)
    ├── page.tsx             # Dashboard (vitals, health score, AI insights)
    ├── appointments/page.tsx# Upcoming + past appointments
    ├── care-plan/page.tsx   # AI care plan with medication tracking
    ├── profile/page.tsx     # Profile, language settings, preferences
    └── records/page.tsx     # Medical records, vitals, clinical documents
```

### Shared Layout System

All three role portals (Admin, Doctor, Patient) share a common `DashboardLayoutWrapper` component that provides:

- **Collapsible sidebar** — expands/collapses on desktop, slides in/out as overlay on mobile.
- **Sticky header** — displays the role label (e.g., "Doctor Portal").
- **Background decorative elements** — grid pattern and blur orbs for depth.
- **Responsive behavior** — floating menu button on mobile for sidebar access.

Each role layout defines its own sidebar navigation items and passes them to `DashboardLayoutWrapper`.

---

## 📦 Component Breakdown

### Layout Components

| Component                | Location                 | Description                                                                                                                                                                                                  |
| :----------------------- | :----------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DashboardLayoutWrapper` | `src/components/layout/` | Shared dashboard shell — collapsible sidebar, sticky header, responsive hamburger menu, decorative background. Accepts `sidebarItems[]` and `roleLabel` props.                                               |
| `Sidebar`                | `src/components/layout/` | Reusable sidebar with active route detection (`usePathname`), collapse/expand toggle, Disconnect (logout) action, user profile footer with role label and online indicator. Exports `SidebarItem` interface. |
| `Navbar`                 | `src/components/`        | Public-facing sticky navbar with logo, Login link, and "Get Started" CTA. Used on the landing page.                                                                                                          |

### Doctor Components

| Component           | Location                 | Props                                           | Description                                                                                                                                                                                                                                                       |
| :------------------ | :----------------------- | :---------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DoctorStatCard`    | `src/components/doctor/` | `label`, `value`, `icon` (union type), `trend?` | Dashboard stat card showing metrics like active patients, consultations, pending reviews, avg triage time. Icon-mapped colored backgrounds.                                                                                                                       |
| `TriageAlertPanel`  | `src/components/doctor/` | `alerts: TriageAlert[]`                         | Live triage alerts panel with "Live" animated badge. Each alert shows patient name, urgency level (critical/high/medium), symptom description, compact vitals grid (BP, Temp, SpO2), and "Jump to Consultation" link. Footer: "Processed by CAVISTA Clinical AI". |
| `UpcomingVisitCard` | `src/components/doctor/` | `appointment: UpcomingAppointment`              | Schedule card with patient avatar, name, priority badge, appointment type, time, room/telehealth indicator, and "Review Chart" link to consultation.                                                                                                              |

### Patient Components

| Component     | Location                  | Props                   | Description                                                                                                                                                                                              |
| :------------ | :------------------------ | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VitalCard`   | `src/components/patient/` | `vital: Vital`          | Individual vital sign display. Dynamic icon from map (Activity, Heart, Thermometer, Wind, Droplet). Status-based coloring (normal=green, caution=amber, critical=red). Trend indicator (up/down/stable). |
| `HealthScore` | `src/components/patient/` | `score: number`         | Circular SVG donut chart visualization. Color changes by score range (≥80 green, ≥60 amber, <60 red). Sub-stats for Daily Goal and Activity Level.                                                       |
| `AIInsights`  | `src/components/patient/` | `insights: AIInsight[]` | AI health insight cards with type-based icons and colors (warning=amber, success=green, info=blue). Sparkles header icon. "View All Recommendations" action.                                             |

---

## 🪝 Custom Hooks

| Hook                | File                             | Returns                                | Description                                                                                                                                                                                                                                                                     |
| :------------------ | :------------------------------- | :------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useDoctorData`     | `src/hooks/useDoctorData.ts`     | `DoctorData`                           | Returns a complete mock doctor dataset: Doctor DR-9921 "Dr. Sarah Wilson" (Cardiologist), stats (124 active patients, 8 consultations, 5 pending, 12m avg triage), 3 upcoming appointments, 2 triage alerts. **Synchronous mock — will be replaced with API calls in Phase 2.** |
| `usePatientData`    | `src/hooks/usePatientData.ts`    | `PatientData`                          | Returns mock patient data: Patient PT-12345 "John Doe" (age 45, blood group O+), health score 82, 5 vitals, 3 AI insights, 3 recent medical records. **Synchronous mock — will be replaced with API calls in Phase 2.**                                                         |
| `useMedicalRecords` | `src/hooks/useMedicalRecords.ts` | `{ account, isAdmin, isDoctor, init }` | Experimental blockchain/wallet-based authentication hook. Simulates a 1.5s wallet connection delay. References MetaMask/smart contract patterns. **Currently unused in the application.**                                                                                       |

---

## 📐 TypeScript Interfaces

### `src/types/doctor.ts`

```typescript
DoctorStats; // { activePatients, consultationsToday, pendingReviews, avgTriageTime }
UpcomingAppointment; // { id, patientName, time, type: 'checkup'|'follow-up'|'emergency',
//   priority: 'normal'|'urgent'|'emergency', status, room }
TriageAlert; // { id, patientName, urgency: 'critical'|'high'|'medium',
//   description, vitals: { bp, temp, spo2 } }
DoctorData; // Aggregate: { id, name, specialty, stats, upcomingAppointments, triageAlerts }
```

### `src/types/medical.ts`

```typescript
Vital; // { id, label, value, unit, icon, status: 'normal'|'caution'|'critical',
//   trend: 'up'|'down'|'stable' }
MedicalRecord; // { id, date, type, doctor, summary }
AIInsight; // { id, type: 'warning'|'info'|'success', title, description }
PatientData; // Aggregate: { id, name, age, bloodGroup, healthScore, vitals,
//   aiInsights, recentRecords }
```

---

## 🎨 Design System

### Theme Tokens

CAVISTA uses a custom CSS design token system with `oklch()` color space, defined in `globals.css` and consumed via Tailwind utility classes:

| Token Category      | Examples                               | Description                     |
| :------------------ | :------------------------------------- | :------------------------------ |
| **Base**            | `--background`, `--foreground`         | Page background and text colors |
| **Components**      | `--card`, `--card-foreground`          | Card surfaces                   |
| **Brand**           | `--primary`, `--primary-foreground`    | Clinical green primary color    |
| **Semantic**        | `--destructive`, `--muted`, `--accent` | Status and emphasis             |
| **Borders & Focus** | `--border`, `--ring`, `--input`        | Input and divider styling       |
| **Sidebar**         | `--sidebar-*`                          | Sidebar-specific token variants |
| **Charts**          | `--chart-1` through `--chart-5`        | Data visualization palette      |

### Typography

| Font          | Variable       | Usage                       |
| :------------ | :------------- | :-------------------------- |
| DM Sans       | `--font-sans`  | Primary UI typeface         |
| Lora          | `--font-serif` | Headings and emphasis       |
| IBM Plex Mono | `--font-mono`  | Code, IDs, technical labels |

### Visual Language

- **Glassmorphism** — frosted glass card backgrounds with backdrop blur and semi-transparent borders.
- **Clinical green** — oklch-based primary hue conveying health and trust.
- **Status colors** — green (normal/success), amber (caution/warning), red (critical/error).
- **Animations** — `animate-fade-in`, `animate-fade-in-up` for page/component transitions; animated pulse for live indicators.
- **Responsive** — mobile-first approach; sidebar collapses on desktop, overlay on mobile.

---

## 🛠️ Tech Stack

| Layer                  | Technology                                   | Purpose                                                         |
| :--------------------- | :------------------------------------------- | :-------------------------------------------------------------- |
| **Framework**          | Next.js 16.1.6 (App Router)                  | Server/client components, file-based routing, static generation |
| **Language**           | TypeScript 5 (strict mode)                   | Type-safe interfaces for all medical data models                |
| **UI Library**         | React 19.2.3                                 | Component architecture with hooks-based state management        |
| **Styling**            | Tailwind CSS v4 + Custom CSS tokens          | Utility-first styling with oklch design token system            |
| **Icons**              | Lucide React                                 | Professional medical and UI iconography                         |
| **Build Optimization** | React Compiler (babel-plugin-react-compiler) | Automatic memoization and performance optimization              |
| **Linting**            | ESLint 9                                     | Code quality enforcement                                        |
| **Path Aliases**       | `@/*` → `./src/*`                            | Clean import paths                                              |

### Planned Additions (Phase 2 & 3)

| Layer                | Technology                                  | Purpose                                                   |
| :------------------- | :------------------------------------------ | :-------------------------------------------------------- |
| **Backend API**      | TBD (Node.js/Express or Next.js API routes) | REST/GraphQL endpoints for data persistence               |
| **Database**         | TBD (PostgreSQL / MongoDB)                  | Patient records, user accounts, audit logs                |
| **Authentication**   | TBD (NextAuth.js / Auth0)                   | Role-based access control (Admin, Doctor, Patient)        |
| **Speech-to-Text**   | Deepgram Nova-3 Medical                     | Real-time clinician dictation transcription               |
| **AI Summarization** | GPT-4o / Claude 3.5 Sonnet                  | Vital extraction, symptom parsing, clinical summarization |
| **ICD Coding**       | Suki AI                                     | Automated ICD-10 code mapping and treatment suggestions   |
| **EMR Integration**  | FHIR API (Epic, Cerner, Athenahealth)       | Bidirectional sync with existing hospital systems         |

---

## 📋 What's Built Right Now (Phase 1 — Frontend)

### Completed Pages & Features

| Area                       | Page/Feature                                 | Status  | Notes                                                               |
| :------------------------- | :------------------------------------------- | :------ | :------------------------------------------------------------------ |
| **Landing**                | Hero, Feature Grid, Role Portals, Footer     | ✅ Done | Animated gradient headline, CTA links to register/login             |
| **Login**                  | Email/Password form + Prototype Nav          | ✅ Done | Includes bypass links for demo navigation to all portals            |
| **Register**               | Role selection (Doctor/Patient), form fields | ✅ Done | No submission logic — UI only                                       |
| **Admin — Users**          | User management table with actions           | ✅ Done | Approve/Deny for pending, Edit for active users                     |
| **Admin — Audit**          | Compliance log viewer                        | ✅ Done | Timestamped entries with user, event, IP, status                    |
| **Admin — Settings**       | AI provider configuration forms              | ✅ Done | Deepgram, GPT-4o/Claude, Suki AI fields                             |
| **Doctor — Dashboard**     | Stats, Triage Alerts, Schedule               | ✅ Done | 4 stat cards, TriageAlertPanel, UpcomingVisitCards                  |
| **Doctor — Appointments**  | Triage queue with priority sorting           | ✅ Done | Urgent/Emergency badges, animated status, start/resume actions      |
| **Doctor — Consultation**  | 3-panel active consultation room             | ✅ Done | Live dictation (simulated), AI extraction (mock), ICD coding (mock) |
| **Doctor — Directory**     | Patient directory with search                | ✅ Done | Table with status badges, hover actions, pagination                 |
| **Doctor — History**       | Transcript history & EMR sync                | ✅ Done | Sync status tracking, "Sync to EMR" action                          |
| **Doctor — Profile**       | Personal info + EMR credentials              | ✅ Done | Epic/Cerner/Athenahealth dropdown, FHIR endpoint fields             |
| **Patient — Dashboard**    | Vitals, Health Score, AI Insights            | ✅ Done | 4 vital cards, SVG donut chart, insight cards                       |
| **Patient — Appointments** | Upcoming + past appointments                 | ✅ Done | Book/Cancel actions, In-person/Telehealth indicators                |
| **Patient — Care Plan**    | AI care plan with medication tracking        | ✅ Done | Interactive checklist, progress bars, action steps                  |
| **Patient — Profile**      | Settings + language selection                | ✅ Done | 4-language toggle (EN/ES/HI/YO), privacy/notifications sections     |
| **Patient — Records**      | Medical records + vitals + documents         | ✅ Done | Export/Upload buttons, timeline, searchable clinical docs table     |

### What Uses Mock Data (To Be Replaced in Phase 2–3)

All data displayed in the application is currently **hardcoded mock data** returned by custom hooks (`useDoctorData`, `usePatientData`) and page-level constants. There are zero API calls. Specifically:

- **Doctor data** — Dr. Sarah Wilson, 124 patients, 8 consultations, 2 triage alerts, 3 appointments.
- **Patient data** — John Doe, age 45, O+ blood group, health score 82, 5 vitals, 3 AI insights.
- **Consultation transcription** — Simulated via `setInterval` appending 5 hardcoded sentences.
- **AI extraction panels** — Hardcoded vitals, symptoms, ICD codes, treatment plans.
- **Admin data** — 3 mock users, 5 mock audit logs.
- **All form submissions** — No handlers; buttons are UI-only placeholders.

---

## 🗺️ Development Roadmap & TODO

### Phase 1 — Frontend (Current)

- [x] Landing page with hero, features, and role portals
- [x] Login and Registration pages (UI)
- [x] Role-based dashboard layouts (Admin, Doctor, Patient)
- [x] Doctor: Dashboard, Appointments, Consultation Room, Directory, History, Profile
- [x] Patient: Dashboard, Appointments, Care Plan, Records, Profile
- [x] Admin: User Management, Audit Logs, Settings
- [x] Reusable component library (VitalCard, HealthScore, AIInsights, StatCard, TriageAlertPanel, etc.)
- [x] Responsive design with collapsible sidebar
- [x] Design token system with oklch color space
- [ ] Fix brand inconsistency (Navbar currently shows "MediChain" instead of "CAVISTA")
- [ ] Dark mode support
- [ ] Accessibility audit (ARIA labels, keyboard navigation, screen reader support)
- [ ] Loading states and skeleton screens
- [ ] Error boundary components
- [ ] Form validation (login, register, profile, settings)

### Phase 2 — Backend

- [ ] Set up backend API (Next.js API routes or separate Node.js service)
- [ ] Database schema design (Users, Patients, Doctors, Records, Appointments, AuditLogs)
- [ ] Authentication & session management (JWT/OAuth with role-based access control)
- [ ] Protected route middleware (redirect unauthenticated users to login)
- [ ] CRUD APIs for all entities (patients, appointments, records, care plans, users)
- [ ] Replace mock hooks (`useDoctorData`, `usePatientData`) with real API calls using `fetch` / SWR / React Query
- [ ] File upload for medical records
- [ ] Audit log persistence with IP tracking and event categorization
- [ ] Admin user approval/denial workflow with database persistence
- [ ] WebSocket setup for real-time features (triage alerts, consultation updates)

### Phase 3 — AI Integration

- [ ] Deepgram Nova-3 Medical WebSocket integration for real-time speech-to-text
- [ ] GPT-4o / Claude 3.5 Sonnet integration for clinical summarization and vital extraction
- [ ] Suki AI webhook integration for ICD-10 code mapping and treatment suggestions
- [ ] NLP pipeline: raw transcript → clinical tokens → structured SOAP notes
- [ ] Patient-friendly translation engine (multi-language summary generation)
- [ ] AI confidence scoring and clinician review/approval workflow
- [ ] FHIR API integration for bidirectional EMR sync (Epic, Cerner, Athenahealth)

### Phase 4 — Deployment & Compliance

- [ ] HIPAA & GDPR compliance audit
- [ ] Data encryption at rest and in transit
- [ ] CI/CD pipeline setup
- [ ] End-to-end testing (Playwright / Cypress)
- [ ] Performance optimization and Lighthouse audit
- [ ] Cloud deployment (Vercel / AWS / Azure)
- [ ] Monitoring and error tracking (Sentry, LogRocket)

---

## 📂 Project Structure Summary

```
CAVISTA/
├── CAVISTA_DOCUMENTATION.md   # This file — project documentation
├── docs/
│   ├── architecture.md        # Route architecture details
│   └── styling.md             # UI/UX design guidelines
├── public/                    # Static assets
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── globals.css        # Theme tokens, fonts, animations (484 lines)
│   │   ├── layout.tsx         # Root layout (Geist fonts)
│   │   ├── (public)/          # Landing, Login, Register
│   │   ├── admin/             # Admin portal (Users, Audit, Settings)
│   │   ├── doctor/            # Doctor portal (6 pages)
│   │   └── patient/           # Patient portal (5 pages)
│   ├── components/
│   │   ├── Navbar.tsx         # Public navbar
│   │   ├── layout/            # DashboardLayoutWrapper, Sidebar
│   │   ├── doctor/            # DoctorStatCard, TriageAlertPanel, UpcomingVisitCard
│   │   └── patient/           # AIInsights, HealthScore, VitalCard
│   ├── hooks/                 # useDoctorData, usePatientData, useMedicalRecords
│   └── types/                 # doctor.ts, medical.ts (TypeScript interfaces)
├── package.json               # Dependencies & scripts
├── next.config.ts             # React Compiler enabled
├── tsconfig.json              # Strict TS, path aliases (@/*)
├── eslint.config.mjs          # ESLint 9 config
└── postcss.config.mjs         # Tailwind CSS PostCSS plugin
```

---

## ▶️ Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

The app runs at `http://localhost:3000`. Use the **Prototype Navigation** links on the Login page to jump directly into any role portal without authentication.

---

**CAVISTA** is more than an EMR — it's a clinical partner that listens, understands, and acts.
