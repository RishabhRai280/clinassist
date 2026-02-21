# 🏥 Smart EMR & Diagnostic Assistant

> Medical Entity Recognition & Structuring Engine for Cavista Hackathon

Convert messy doctor-patient consultation transcripts into clean, audit-ready EMR entries using AI.

## ✨ Features

🎯 **Zero-Hallucination System** - Board-certified medical scribe logic  
🔍 **Negation Handling** - Correctly interprets "patient denies chest pain"  
📊 **Complete Entity Extraction** - Vitals, Symptoms, Diagnosis, Medications, History, Allergies  
📝 **Audit Trail** - Evidence quotes from original transcript  
⚡ **FastAPI Backend** - Production-ready REST API  
🤖 **Gemini 1.5 Flash** - Google's latest AI model  

## 🚀 Quick Start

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

## 📡 API Usage

### Extract EMR Data

```bash
POST /api/v1/extract-emr
Content-Type: application/json

{
  "transcript": "Patient has fever for 3 days. Temperature was 101F yesterday. No cough. BP 140/90 this morning. Taking metformin for diabetes."
}
```

### Response

```json
{
  "success": true,
  "data": {
    "symptoms": [
      {
        "name": "Fever",
        "duration": "3 days",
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

## 🎯 What Gets Extracted

| Entity Type | What We Extract |
|-------------|-----------------|
| **Symptoms** | Name, severity, duration, onset, status |
| **Vitals** | Temperature, BP, HR, RR, SpO2, Blood Sugar |
| **Diagnosis** | Condition, status (suspected/confirmed), exact phrase |
| **Medications** | Name, dosage, frequency, duration, indication |
| **History** | Past conditions with duration |
| **Allergies** | Allergen, type, reaction |
| **Negations** | Explicitly denied symptoms |

## 🔍 Negation Handling

The system correctly interprets:
- "Patient denies chest pain" → Negative symptom, NOT active symptom
- "No cough" → Added to negative_symptoms
- "Not experiencing nausea" → Classified as negation
- "Without fever" → Properly handled

## 📁 Project Structure

```
backend/
├── main.py                    # FastAPI application
├── config.py                  # Configuration
├── models.py                  # Pydantic models
├── prompts.py                 # System prompt
├── services/
│   └── gemini_service.py      # Gemini integration
├── requirements.txt           # Dependencies
├── .env.example              # Config template
├── test_example.py           # Test script
└── README.md                 # Documentation
```

## 🧪 Testing

```bash
# Run test script
python test_example.py

# Or use curl
curl -X POST http://localhost:8000/api/v1/extract-emr \
  -H "Content-Type: application/json" \
  -d '{"transcript": "Patient has fever, denies cough"}'
```


## 🔧 API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## 💡 Example Transcripts

### Simple Case
```
Patient has fever for 3 days, BP 140/90
```

### With Negations
```
Patient denies chest pain, no cough, has headache since yesterday
```

### Complex Case
```
Doctor: What brings you in today?
Patient: I've had a fever for 3 days. It started gradually.
Doctor: What was your temperature?
Patient: 101F yesterday at home.
Doctor: Any cough or chest pain?
Patient: No cough. No chest pain.
Doctor: Let me check vitals. BP is 140/90, heart rate 88.
Patient: I take metformin daily for diabetes.
Doctor: Any allergies?
Patient: Allergic to penicillin - gives me a rash.
Doctor: I suspect a viral infection.
```

## 🛠️ Technology Stack

- **Framework**: FastAPI 0.109.0
- **AI Model**: Google Gemini 1.5 Flash
- **Validation**: Pydantic 2.5.3
- **Server**: Uvicorn 0.27.0
- **Language**: Python 3.8+

## 🎓 Key Implementation Details

### Zero-Hallucination Architecture
- Strict system prompt with explicit rules
- No assumptions or inferences
- Only extract explicitly mentioned data
- Return null for missing fields

### Negation Detection
- Detects: "no", "denies", "not experiencing", "without"
- Separates negative symptoms from active symptoms
- Preserves exact wording for audit trail

### Audit-Ready Output
- Evidence quotes from transcript
- Extraction metadata (fields extracted/missing)
- Confidence levels
- Exact phrases for diagnosis

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "API key not configured" | Create .env file with GEMINI_API_KEY |
| Import errors | Run `pip install -r requirements.txt` |
| Port 8000 in use | Change port or kill existing process |
| Connection refused | Make sure server is running |

## 📦 Installation

### Requirements
- Python 3.8 or higher
- pip (Python package manager)
- Google Gemini API key

### Steps
1. Clone the repository
2. Install dependencies: `pip install -r backend/requirements.txt`
3. Configure API key in `.env`
4. Run server: `python backend/run.py`

## 🚀 Deployment

For production deployment:
1. Use environment variables for configuration
2. Enable HTTPS
3. Add rate limiting
4. Implement authentication
5. Use a production ASGI server (Gunicorn + Uvicorn)

## 🤝 Contributing

This project was built for the Cavista Hackathon 2024.

## 📄 License

Built for Cavista Hackathon 2024

## 🎯 Hackathon Deliverables

✅ Zero-hallucination system prompt  
✅ Negation handling implementation  
✅ Complete entity extraction (Vitals, S, O, A, P)  
✅ Audit-ready output with evidence quotes  
✅ FastAPI structure with proper folder organization  
✅ Gemini 1.5 Flash integration  
✅ Comprehensive documentation  
✅ Test examples and scripts  

---

