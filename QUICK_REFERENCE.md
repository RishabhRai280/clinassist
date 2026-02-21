# Quick Reference Card - Smart EMR Assistant

## 🚀 Quick Start (3 Steps)

```bash
# 1. Install
cd backend
pip install -r requirements.txt

# 2. Configure
copy .env.example .env
# Add your GEMINI_API_KEY to .env

# 3. Run
python run.py
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API information |
| GET | `/health` | Health check |
| POST | `/api/v1/extract-emr` | Extract EMR data |

## 🔧 Quick Test

```bash
# Test with curl
curl -X POST http://localhost:8000/api/v1/extract-emr \
  -H "Content-Type: application/json" \
  -d '{"transcript": "Patient has fever for 3 days, denies cough"}'

# Test with Python
python test_example.py
```

## 📋 Request Format

```json
{
  "transcript": "your consultation text here"
}
```

## 📊 Response Structure

```json
{
  "success": true,
  "data": {
    "symptoms": [...],
    "vitals": {...},
    "diagnosis": [...],
    "medications": [...],
    "past_medical_history": [...],
    "allergies": [...],
    "negative_symptoms": [...],
    "extraction_metadata": {...}
  }
}
```

## 🎯 Entity Types Extracted

| Entity | Fields | Example |
|--------|--------|---------|
| **Symptoms** | name, severity, duration, onset, status | "Fever for 3 days" |
| **Vitals** | value, unit, when_measured, status | "BP 140/90 this morning" |
| **Diagnosis** | condition, status, mentioned_as | "Suspected viral infection" |
| **Medications** | name, dosage, frequency, indication | "Metformin daily for diabetes" |
| **History** | condition, duration | "Diabetes for 5 years" |
| **Allergies** | allergen, type, reaction | "Allergic to penicillin" |
| **Negations** | denied symptoms | "No cough, denies chest pain" |

## 🔍 Negation Keywords

The system detects these patterns:
- "no [symptom]"
- "denies [symptom]"
- "not experiencing [symptom]"
- "without [symptom]"
- "no signs of [symptom]"

## ⚙️ Configuration

**Environment Variables (.env):**
```
GEMINI_API_KEY=your_key_here
```

**Gemini Settings:**
- Model: gemini-1.5-flash
- Temperature: 0.1
- Max Tokens: 8192

## 📁 File Structure

```
backend/
├── main.py              # FastAPI app
├── config.py            # Settings
├── models.py            # Data models
├── prompts.py           # System prompt
├── services/
│   └── gemini_service.py
├── requirements.txt
├── .env                 # Your config
└── test_example.py      # Tests
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "API key not configured" | Create .env file with GEMINI_API_KEY |
| Import errors | Run `pip install -r requirements.txt` |
| Port 8000 in use | Change port in run.py or kill process |
| JSON parsing error | Check Gemini API response in raw_response |

## 📚 Documentation URLs

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health: http://localhost:8000/health

## 🧪 Test Examples

**Simple:**
```
"Patient has fever for 3 days, BP 140/90"
```

**With Negation:**
```
"Patient denies chest pain, no cough, has headache"
```

**Complex:**
```
"Fever 101F yesterday, BP 140/90 this morning, 
taking metformin for diabetes (5 years), 
allergic to penicillin, suspected viral infection"
```

## 💡 Pro Tips

1. **Low temperature (0.1)** ensures consistent extraction
2. **Negations** are automatically detected and separated
3. **Null values** mean data wasn't mentioned (not inferred)
4. **Evidence quotes** in metadata for audit trail
5. **Duration mapping** links symptoms to their durations

## 🎓 Key Features

✅ Zero hallucination  
✅ Negation handling  
✅ Audit-ready output  
✅ Type-safe models  
✅ CORS enabled  
✅ Error handling  
✅ API documentation  

## 📞 Quick Commands

```bash
# Start server
python run.py

# Start with custom port
uvicorn main:app --port 8080

# Run tests
python test_example.py

# Check health
curl http://localhost:8000/health

# View logs
# (shown in terminal where server runs)
```

## 🔐 Security Notes

- Never commit .env file
- Keep API key secret
- Use HTTPS in production
- Validate all inputs
- Sanitize outputs

## 📦 Dependencies

- fastapi==0.109.0
- uvicorn==0.27.0
- pydantic==2.5.3
- google-generativeai==0.3.2
- python-dotenv==1.0.0

---

**Need more help?** Check:
- SETUP_GUIDE.md - Detailed setup
- ARCHITECTURE.md - System design
- IMPLEMENTATION_SUMMARY.md - Full details
- backend/README.md - Technical docs
