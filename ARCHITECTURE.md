# System Architecture - Smart EMR & Diagnostic Assistant

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  (Frontend App / Postman / curl / test_example.py)              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP POST /api/v1/extract-emr
                             │ { "transcript": "..." }
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      FASTAPI APPLICATION                         │
│                         (main.py)                                │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Endpoints:                                               │  │
│  │  • GET  /              → API Info                        │  │
│  │  • GET  /health        → Health Check                    │  │
│  │  • POST /api/v1/extract-emr → EMR Extraction            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Middleware:                                              │  │
│  │  • CORS (allow all origins)                              │  │
│  │  • Request validation (Pydantic)                         │  │
│  │  • Error handling                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ TranscriptRequest
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                               │
│                  (services/gemini_service.py)                    │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  GeminiService                                            │  │
│  │  ├─ extract_medical_entities()                           │  │
│  │  │   ├─ Construct prompt                                 │  │
│  │  │   ├─ Call Gemini API                                  │  │
│  │  │   ├─ Clean JSON response                              │  │
│  │  │   └─ Parse & validate                                 │  │
│  │  └─ _clean_json_response()                               │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ System Prompt + Transcript
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GOOGLE GEMINI 1.5 FLASH                       │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Configuration:                                           │  │
│  │  • Model: gemini-2.5-flash                               │  │
│  │  • Temperature: 0.1 (low for consistency)                │  │
│  │  • Max Tokens: 8192                                      │  │
│  │  • Top P: 0.95                                           │  │
│  │  • Top K: 40                                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  System Prompt (SYSTEM_PROMPT_CLINICAL_NLP_V2):          │  │
│  │  • Zero-hallucination rules                              │  │
│  │  • Negation handling logic                               │  │
│  │  • Entity extraction rules                               │  │
│  │  • Strict JSON output format                             │  │
│  │  • Validation checklist                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Structured JSON Response
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA MODELS LAYER                           │
│                        (models.py)                               │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Pydantic Models:                                         │  │
│  │  • TranscriptRequest                                      │  │
│  │  • StructuredEMR                                          │  │
│  │    ├─ Symptom[]                                          │  │
│  │    ├─ Vitals                                             │  │
│  │    ├─ Diagnosis[]                                        │  │
│  │    ├─ Medication[]                                       │  │
│  │    ├─ MedicalHistory[]                                   │  │
│  │    ├─ Allergy[]                                          │  │
│  │    ├─ negative_symptoms[]                                │  │
│  │    └─ ExtractionMetadata                                 │  │
│  │  • EMRResponse                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Validated Response
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│                    (Structured EMR Data)                         │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Request Flow

```
Client Request
    │
    ├─ Raw Transcript Text
    │
    ▼
FastAPI Endpoint
    │
    ├─ Validate with Pydantic (TranscriptRequest)
    │
    ▼
GeminiService
    │
    ├─ Load System Prompt (prompts.py)
    ├─ Construct Full Prompt
    ├─ Configure Gemini API
    │
    ▼
Gemini 2.5 Flash API
    │
    ├─ Process with Clinical NLP Logic
    ├─ Extract Entities
    ├─ Handle Negations
    ├─ Generate JSON
    │
    ▼
Response Processing
    │
    ├─ Clean JSON (remove markdown)
    ├─ Parse JSON
    ├─ Validate with Pydantic (StructuredEMR)
    │
    ▼
Client Response
```

### 2. Entity Extraction Pipeline

```
Raw Transcript
    │
    ▼
┌─────────────────────────────────────┐
│   NEGATION DETECTION                │
│   • "no", "denies", "without"       │
│   • Classify as negative_symptoms   │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│   SYMPTOM EXTRACTION                │
│   • Name, severity, duration        │
│   • Onset, status                   │
│   • Duration mapping                │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│   VITALS EXTRACTION                 │
│   • Temperature, BP, HR, RR         │
│   • SpO2, Blood Sugar               │
│   • Context: when, where, status    │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│   DIAGNOSIS EXTRACTION              │
│   • Condition name                  │
│   • Status: suspected/confirmed     │
│   • Exact phrase from transcript    │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│   MEDICATION EXTRACTION             │
│   • Name, dosage, frequency         │
│   • Duration, indication            │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│   HISTORY & ALLERGIES               │
│   • Past medical history            │
│   • Allergies with reactions        │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│   METADATA GENERATION               │
│   • Fields extracted                │
│   • Fields missing                  │
│   • Confidence level                │
└─────────────────────────────────────┘
    │
    ▼
Structured EMR JSON
```

## Component Responsibilities

### main.py (FastAPI Application)
- Route definitions
- Request/response handling
- CORS configuration
- Error handling
- API documentation

### config.py (Configuration)
- Environment variable loading
- API key management
- Settings validation

### models.py (Data Models)
- Request/response schemas
- Type validation
- Data structure definitions

### prompts.py (System Prompts)
- Clinical NLP extraction rules
- Negation handling logic
- Output format specifications
- Validation rules

### services/gemini_service.py (AI Integration)
- Gemini API communication
- Prompt construction
- Response cleaning
- JSON parsing

## Security Considerations

```
┌─────────────────────────────────────┐
│   SECURITY LAYERS                   │
├─────────────────────────────────────┤
│ 1. API Key Protection               │
│    • .env file (not in git)         │
│    • Environment variables          │
├─────────────────────────────────────┤
│ 2. Input Validation                 │
│    • Pydantic models                │
│    • Type checking                  │
├─────────────────────────────────────┤
│ 3. Output Validation                │
│    • JSON schema validation         │
│    • Pydantic parsing               │
├─────────────────────────────────────┤
│ 4. Error Handling                   │
│    • Try-catch blocks               │
│    • HTTP exceptions                │
│    • Graceful degradation           │
└─────────────────────────────────────┘
```

## Scalability Considerations

### Current Architecture
- Single instance FastAPI server
- Synchronous Gemini API calls
- In-memory processing


## Technology Stack

```
┌─────────────────────────────────────┐
│   TECHNOLOGY STACK                  │
├─────────────────────────────────────┤
│ Framework: FastAPI 0.109.0          │
│ Server: Uvicorn 0.27.0              │
│ Validation: Pydantic 2.5.3          │
│ AI: Google Gemini 1.5 Flash         │
│ SDK: google-generativeai 0.3.2     │
│ Config: python-dotenv 1.0.0         │
│ Language: Python 3.8+               │
└─────────────────────────────────────┘
```

## Deployment Architecture

```
Development:
    localhost:8000 → FastAPI → Gemini API

Production (Suggested):
    Load Balancer
        │
        ├─ FastAPI Instance 1 ─┐
        ├─ FastAPI Instance 2 ─┼─→ Gemini API
        └─ FastAPI Instance N ─┘
        │
        └─ Redis Cache (optional)
        │
        └─ PostgreSQL (optional)
```

---

