# ClinAssist - Smart EMR & Diagnostic Assistant

Welcome to the **ClinAssist - Voice-First AI EMR & Diagnostic Assistant**. This application is built as a highly responsive, modern clinical dashboard designed specifically to streamline hospital workflows for Patients, Doctors, and Administrators, backed by a robust AI-powered Medical Entity Recognition engine.

## 🌟 Highlights

- **Zero-Hallucination System:** Board-certified medical scribe logic converting messy transcripts into clean, audit-ready EMR entries.
- **Ambient Dictation UI:** Capturing natural doctor-patient conversations with real-time extraction of vitals, symptoms, and ICD-10 suggestions.
- **Health Companion AI:** Intelligent chatbot that explains medical terms, provides daily health tips, and supports patients' wellness journey.
- **Unified Access Portals:** Offering role-specific, secure, glassmorphic UI layouts for Patient, Doctor, and Admin experiences.
- **FastAPI Backend Structure:** Production-ready REST API utilizing Google Gemini 1.5 Flash.

## 📁 Repository Structure

```
Cavista_hackathon/
├── src/                          # Frontend Application (Next.js)
│   ├── app/                      # App router for Role-based UI portals
│   ├── components/               # Shareable, animated UI components
│   └── hooks/                    # Custom React hooks
│
├── backend/                      # Backend Application (FastAPI)
│   ├── api/                      # REST API routes
│   ├── services/                 # Business logic and Gemini integration
│   ├── models.py                 # Pydantic data models
│   ├── prompts.py                # System prompts for Gemini
│   └── main.py                   # FastAPI server entry point
│
├── docs/                         # Project Documentation
│   └── SETUP_GUIDE.md            # Extensive setup instructions 
└── README.md
```

## 🚀 Quick Start (Backend)

```bash
# 1. Install dependencies
cd backend
pip install -r requirements.txt

# 2. Configure API key
copy .env.example .env
# Edit .env and add: GEMINI_API_KEY=your_key_here

# 3. Start server
python run.py
```
Server runs at: http://localhost:8000

## 🎨 Quick Start (Frontend)

```bash
# 1. Install dependencies
npm install

# 2. Run the Development Server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. From the customized Landing Page, you can navigate safely via the sandbox portal to the distinct Doctor or Patient dashboards.

## 🛠️ Technology Stack

**Frontend:**
- Framework: Next.js (App Router), React
- Language: TypeScript
- Styling: Tailwind CSS, custom CSS theme variables, Framer Motion
- Icons: Lucide React

**Backend:**
- Framework: FastAPI 0.109.0
- AI Model: Google Gemini 1.5 Flash
- Validation: Pydantic 2.5.3
- Language: Python 3.8+

---
**Built with ❤️ for Cavista Hackathon**
