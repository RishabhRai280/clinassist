# 🧪 Complete Testing Guide

## Step 1: Get Gemini API Key

1. Go to: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

## Step 2: Add API Key

Open `backend/.env` file and replace:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

With your actual key:
```
GEMINI_API_KEY=AIzaSyC...your_actual_key
```

## Step 3: Start the Server

Open a terminal in the backend folder and run:

```bash
cd backend
python run.py
```

You should see:
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

## Step 4: Test the API

### Option A: Using the Test Script

Open a NEW terminal (keep the server running) and run:

```bash
cd backend
python test_example.py
```

### Option B: Using curl

```bash
curl -X POST http://localhost:8000/api/v1/extract-emr ^
  -H "Content-Type: application/json" ^
  -d "{\"transcript\": \"Patient has fever for 3 days, denies cough\"}"
```

### Option C: Using Postman

1. Import `backend/postman_collection.json`
2. Run the "Extract EMR - Simple Case" request

### Option D: Using Browser (Swagger UI)

1. Go to: http://localhost:8000/docs
2. Click on "POST /api/v1/extract-emr"
3. Click "Try it out"
4. Enter a transcript in the request body:
```json
{
  "transcript": "Patient has fever for 3 days. Temperature was 101F yesterday. No cough. BP 140/90 this morning."
}
```
5. Click "Execute"

## Expected Output

You should see structured JSON like:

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
    "negative_symptoms": ["No cough"]
  }
}
```

## Troubleshooting

### Error: "GEMINI_API_KEY not configured"
- Make sure you edited `backend/.env` with your actual API key
- Restart the server after editing .env

### Error: "Connection refused"
- Make sure the server is running (Step 3)
- Check if port 8000 is available

### Error: "Module not found"
- Run: `pip install -r backend/requirements.txt`

### Server won't start
- Check if another process is using port 8000
- Try: `uvicorn main:app --port 8080` (use different port)

## Test Cases to Try

### 1. Simple Case
```json
{
  "transcript": "Patient has fever for 3 days, BP 140/90"
}
```

### 2. With Negations
```json
{
  "transcript": "Patient denies chest pain, no cough, has headache since yesterday"
}
```

### 3. Complex Case
```json
{
  "transcript": "Patient has fever for 3 days. Temperature was 101F yesterday. No cough. No chest pain. BP 140/90 this morning. Heart rate 88 bpm. Taking metformin daily for diabetes. I've had diabetes for 5 years. Allergic to penicillin - gives me a rash. Doctor suspects viral infection."
}
```

## Quick Commands

```bash
# Start server
cd backend
python run.py

# In another terminal - test
cd backend
python test_example.py

# Check health
curl http://localhost:8000/health

# Stop server
Press Ctrl+C in the server terminal
```
