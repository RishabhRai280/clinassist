from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import TranscriptRequest, EMRResponse, StructuredEMR
from services.gemini_service import GeminiService
from config import settings

app = FastAPI(
    title="Smart EMR & Diagnostic Assistant",
    description="Medical Entity Recognition & Structuring Engine using Gemini 1.5 Flash",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "message": "Smart EMR & Diagnostic Assistant API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "extract": "/api/v1/extract-emr"
        }
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gemini_configured": settings.is_configured
    }

@app.post("/api/v1/extract-emr", response_model=EMRResponse)
async def extract_emr(request: TranscriptRequest):
    """
    Extract structured EMR data from raw medical consultation transcript.
    
    This endpoint uses Gemini 1.5 Flash to convert messy spoken clinical dialogue
    into clean, audit-ready EMR entries with zero hallucination.
    
    Features:
    - Negation handling (e.g., "patient denies chest pain")
    - Entity extraction (Vitals, Symptoms, Diagnosis, Medications, etc.)
    - Evidence quotes for audit trail
    - ICD-10-CM code support
    """
    if not settings.is_configured:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key not configured. Please set GEMINI_API_KEY in .env file"
        )
    
    try:
        # Initialize Gemini service
        gemini_service = GeminiService()
        
        # Extract medical entities
        result = gemini_service.extract_medical_entities(request.transcript)
        
        if not result["success"]:
            raise HTTPException(
                status_code=500,
                detail=result.get("error", "Unknown error during extraction")
            )
        
        # Validate and structure the response
        structured_emr = StructuredEMR(**result["data"])
        
        return EMRResponse(
            success=True,
            data=structured_emr,
            raw_response=result.get("raw_response")
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing transcript: {str(e)}"
        )
