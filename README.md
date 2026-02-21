# CAVISTA Frontend

Welcome to the frontend repository for the **CAVISTA - Voice-First AI EMR & Diagnostic Assistant**. This application is built as a highly responsive, modern "Clinical Dashboard" designed specifically to streamline hospital workflows for Patients, Doctors, and Administrators.

## Overview

CAVISTA is engineered to reduce doctor burnout by providing an intuitive interface for:
- **Ambient Dictation:** Capturing natural doctor-patient conversations.
- **Clinical Intelligence:** Extracting vitals, symptoms, and suggesting ICD-10 codes dynamically.
- **Unified Access:** Offering role-specific, secure layouts for different types of hospital users.

## 🎨 UI/UX Design System

The application utilizes a stunning, glassmorphic design system to create a soothing, professional environment. Key aesthetic choices include:
- **Unified `DashboardLayoutWrapper`:** All internal portals (Patient, Doctor, Admin) share a highly consistent collapsible sidebar and fluid content area.
- **Modern Styling:** Built utilizing comprehensive Tailwind CSS utility classes and custom OKLCH color palettes (see `globals.css`). 
- **Interactive Elements:** Features fluid animations (`animate-fade-in-up`, `animate-pulse`), glass-paneled surfaces (`backdrop-blur-xl`), and subtle geometric background grids.
- **Iconography:** Uses `lucide-react` for clean, consistent vector icons across the platform.

## 🛠 Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Custom CSS Theme Variables
- **Icons:** Lucide React
- **Architecture:** Client-side rendered components mimicking complex AI dictation logic through responsive Mock data providers.

## 📂 Project Structure

- `src/app/(public)`: Dynamic Public Landing Page and Authentication placeholders.
- `src/app/patient`: Patient Portal displaying Care Plans, History, and Appointments.
- `src/app/doctor`: Doctor Portal featuring the Consultation Room, Directory, and Triage view.
- `src/app/admin`: Admin Portal for User Management and Auditing.
- `src/components/layout`: Reusable structural components like `Navbar`, `Sidebar`, and the wrapper layout.
- `src/hooks`: Custom hooks like `useMedicalRecords` for simulating authenticated state.

## 🚀 Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run the Development Server:**
   ```bash
   npm run dev
   ```

3. **Access the Application:**
   Open [http://localhost:3000](http://localhost:3000) (or whichever port is utilized by Next.js) in your browser. From the customized Landing Page, you can navigate to the distinct Doctor, Patient or Admin portals.

---

*Designed and developed for the CAVISTA Hackathon.*
