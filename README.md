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

## 📁 Project Structure

```
Cavista_hackathon/
├── backend/                      # Backend application
│   ├── api/                      # API layer
│   │   ├── routes/              # API routes
│   │   │   ├── __init__.py
│   │   │   └── emr.py           # EMR extraction endpoint
│   │   └── __init__.py
│   ├── services/                # Business logic
│   │   ├── __init__.py
│   │   └── gemini_service.py    # Gemini API integration
│   ├── tests/                   # Test files
│   │   ├── __init__.py
│   │   ├── test_example.py      # Basic tests
│   │   ├── test_noisy_transcript.py  # Noise filtering tests
│   │   └── sample_transcripts.json   # Test data
│   ├── utils/                   # Utility functions
│   │   └── __init__.py
│   ├── docs/                    # Backend documentation
│   │   ├── README.md
│   │   └── postman_collection.json
│   ├── __init__.py
│   ├── main.py                  # FastAPI application entry point
│   ├── config.py                # Configuration settings
│   ├── models.py                # Pydantic data models
│   ├── prompts.py               # System prompts for Gemini
│   ├── requirements.txt         # Python dependencies
│   ├── run.py                   # Server startup script
│   ├── start.bat                # Windows startup script
│   ├── .env.example             # Environment template
│   └── .gitignore               # Git ignore rules
├── docs/                        # Project documentation
│   ├── SETUP_GUIDE.md           # Setup instructions
│   ├── ARCHITECTURE.md          # System architecture
│   ├── IMPLEMENTATION_SUMMARY.md # Implementation details
│   ├── QUICK_REFERENCE.md       # Quick reference card
│   ├── TEST_INSTRUCTIONS.md     # Testing guide
│   └── ACCURACY_AND_FILTERING.md # Accuracy documentation
├── .gitignore                   # Root git ignore
└── README.md                    # This file
```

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

## 📡 API Endpoints

- `GET /` - API information
- `GET /health` - Health check
- `POST /api/v1/extract-emr` - Extract EMR data from transcript

## 🧪 Testing

```bash
# Run basic tests
cd backend
python tests/test_example.py

# Run noise filtering tests
python tests/test_noisy_transcript.py
```

## 📚 Documentation

- **[docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)** - Detailed setup instructions
- **[docs/QUICK_REFERENCE.md](docs/QUICK_REFERENCE.md)** - Quick reference card
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** - System architecture
- **[docs/IMPLEMENTATION_SUMMARY.md](docs/IMPLEMENTATION_SUMMARY.md)** - Complete details
- **[docs/TEST_INSTRUCTIONS.md](docs/TEST_INSTRUCTIONS.md)** - Testing guide
- **[docs/ACCURACY_AND_FILTERING.md](docs/ACCURACY_AND_FILTERING.md)** - Accuracy info

## 🔧 API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🛠️ Technology Stack

- **Framework**: FastAPI 0.109.0
- **AI Model**: Google Gemini 1.5 Flash
- **Validation**: Pydantic 2.5.3
- **Server**: Uvicorn 0.27.0
- **Language**: Python 3.8+

## 🎯 Hackathon Deliverables

✅ Zero-hallucination system prompt  
✅ Negation handling implementation  
✅ Complete entity extraction  
✅ Audit-ready output  
✅ Proper folder structure  
✅ Comprehensive documentation  
✅ Test suite  

---

**Built with ❤️ for Cavista Hackathon 2024**
