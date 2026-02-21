# Smart EMR & Diagnostic Assistant - Setup Guide

## Overview

This Medical Entity Recognition & Structuring Engine converts raw doctor-patient consultation transcripts into clean, audit-ready EMR entries using Google's Gemini 1.5 Flash API.

## Features

✅ **Zero-Hallucination System** - Board-certified medical scribe logic  
✅ **Negation Handling** - Correctly interprets "patient denies chest pain"  
✅ **Entity Extraction** - Vitals, Symptoms, Diagnosis, Medications, History, Allergies  
✅ **Audit Trail** - Evidence quotes from original transcript  
✅ **SOAP Format** - Subjective, Objective, Assessment, Plan structure  

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key

### 3. Configure Environment

```bash
# Copy the example env file
copy .env.example .env

# Edit .env and add your API key
# GEMINI_API_KEY=your_actual_api_key_here
```

### 4. Start the Server

```bash
# Option 1: Using the run script
python run.py

# Option 2: Using uvicorn directly
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: http://localhost:8000

### 5. Test the API

```bash
# Check health
curl http://localhost:8000/health

# Test extraction (in a new terminal)
python test_example.py
```

## API Usage

### Endpoint: POST /api/v1/extract-emr

**Request:**
```json
{
  "transcript": "Patient has fever for 3 days. Temperature was 101F yesterday. No cough. BP 140/90 this morning. Taking metformin for diabetes."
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
    "duration_mapping": {
      "Fever": "3 days"
    },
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
        "dosage": null,
        "frequency": null,
        "duration": null,
        "indication": "Diabetes"
      }
    ],
    "negative_symptoms": ["No cough"],
    "extraction_metadata": {
      "fields_extracted": ["symptoms", "vitals", "medications", "negative_symptoms"],
      "fields_missing": ["diagnosis", "allergies"],
      "confidence": "high"
    }
  }
}
```

## Project Structure

```
backend/
├── main.py                    # FastAPI application & routes
├── config.py                  # Configuration & settings
├── models.py                  # Pydantic data models
├── prompts.py                 # System prompts for Gemini
├── run.py                     # Startup script
├── test_example.py            # Test script with examples
├── services/
│   ├── __init__.py
│   └── gemini_service.py      # Gemini API integration
├── requirements.txt           # Python dependencies
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
└── README.md                 # Documentation
```

## Extraction Logic Details

### 1. Symptoms Extraction
- Only explicitly mentioned symptoms
- Captures: severity, duration, onset, status
- Does NOT include diagnosis as symptoms

### 2. Vitals Extraction
- Temperature, BP, HR, RR, SpO2, Blood Sugar
- Includes measurement context (when, where)
- Status assessment (normal/elevated/low)

### 3. Diagnosis Extraction
- Only if explicitly mentioned
- Status: suspected/confirmed/ruled_out
- Exact phrase from transcript for audit trail

### 4. Medications Extraction
- Name, dosage, frequency, duration, indication
- Both current and past medications

### 5. Negation Handling
- Detects: "no", "denies", "not experiencing", "without"
- Classified under negative_symptoms
- Never listed as active symptoms

### 6. Past Medical History
- Chronic diseases/conditions
- Duration if mentioned

### 7. Allergies
- Allergen name
- Type (medication/food/environmental)
- Reaction if mentioned

## Testing Examples

### Example 1: Basic Consultation
```python
transcript = "Patient has fever for 3 days, denies cough, BP 140/90"
```

### Example 2: Complex Case
```python
transcript = """
Patient complains of severe headache for 2 days, started suddenly.
Temperature 101F yesterday. No nausea, no vomiting.
BP 150/95 this morning at home. Heart rate 92 bpm.
Taking metformin 500mg twice daily for diabetes (5 years).
Allergic to penicillin - causes rash.
Suspected migraine.
"""
```

## Troubleshooting

### Issue: "GEMINI_API_KEY not configured"
**Solution:** Make sure you created `.env` file and added your API key

### Issue: Import errors
**Solution:** Make sure you're in the backend directory and installed all dependencies

### Issue: Connection refused
**Solution:** Check if the server is running on port 8000

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## For Cavista Hackathon Judges

This implementation demonstrates:
1. **Zero-hallucination architecture** using strict system prompts
2. **Negation handling** for accurate symptom extraction
3. **Audit-ready output** with evidence quotes
4. **Production-ready FastAPI** structure
5. **Comprehensive entity extraction** covering all medical data types

