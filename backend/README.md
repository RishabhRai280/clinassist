# Smart EMR & Diagnostic Assistant

Medical Entity Recognition & Structuring Engine using Gemini 1.5 Flash API for the Cavista Hackathon.

## Features

- **Zero-Hallucination System**: Board-Certified Medical Scribe logic
- **Negation Handling**: Correctly interprets "patient denies chest pain"
- **Entity Extraction**: Vitals, Symptoms, Diagnosis, Medications, History, Allergies
- **Audit-Ready**: Evidence quotes from original transcript
- **ICD-10-CM Support**: Official diagnosis codes
- **SOAP Format**: Subjective, Objective, Assessment, Plan structure

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure Gemini API:
```bash
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

3. Run the server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### POST /api/v1/extract-emr

Extract structured EMR data from raw consultation transcript.

**Request Body:**
```json
{
  "transcript": "Patient complains of fever for 3 days. Temperature was 101F yesterday. No cough. BP 140/90 this morning. Taking metformin for diabetes."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "symptoms": [
      {
        "name": "Fever",
        "severity": null,
        "duration": "3 days",
        "onset": null,
        "status": "ongoing"
      }
    ],
    "vitals": {
      "temperature": {
        "value": 101,
        "unit": "F",
        "when_measured": "yesterday",
        "status": "elevated"
      },
      "blood_pressure": {
        "systolic": 140,
        "diastolic": 90,
        "when_measured": "this morning",
        "status": "elevated"
      }
    },
    "medications": [
      {
        "name": "Metformin",
        "indication": "Diabetes"
      }
    ],
    "negative_symptoms": ["No cough"]
  }
}
```

## Project Structure

```
backend/
├── main.py                 # FastAPI application
├── config.py              # Configuration settings
├── models.py              # Pydantic models
├── prompts.py             # System prompts
├── services/
│   ├── __init__.py
│   └── gemini_service.py  # Gemini API integration
├── requirements.txt       # Dependencies
├── .env.example          # Environment template
└── README.md             # Documentation
```

## Extraction Logic

### 1. Symptoms
- Extracts only explicitly mentioned symptoms
- Captures severity, duration, onset, status
- Does NOT include diagnosis as symptoms

### 2. Vitals
- Temperature, BP, HR, RR, SpO2, Blood Sugar
- Includes measurement context (when, where)
- Status assessment (normal/elevated/low)

### 3. Diagnosis
- Only if explicitly mentioned
- Status: suspected/confirmed/ruled_out
- Exact phrase from transcript

### 4. Medications
- Name, dosage, frequency, duration, indication
- Both current and past medications

### 5. Negation Handling
- Detects: "no", "denies", "not experiencing", "without"
- Classified under negative_symptoms
- Never listed as active symptoms

## Testing

Example curl command:
```bash
curl -X POST "http://localhost:8000/api/v1/extract-emr" \
  -H "Content-Type: application/json" \
  -d '{
    "transcript": "Patient has fever for 3 days, denies cough, BP 140/90"
  }'
```

## License

Built for Cavista Hackathon 2024
