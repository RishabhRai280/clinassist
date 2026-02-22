from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from services.health_companion_service import HealthCompanionService

router = APIRouter()
health_companion_service = HealthCompanionService()

class ChatRequest(BaseModel):
    patient_id: str = Field(..., min_length=1, max_length=128)
    message: str = Field(..., min_length=1, max_length=2000)
    patient_context: Optional[Dict[str, Any]] = None

class DailyTipRequest(BaseModel):
    patient_context: Optional[Dict[str, Any]] = None

class ExplainTermRequest(BaseModel):
    term: str = Field(..., min_length=1, max_length=200)

@router.post("/chat")
async def chat_with_companion(request: ChatRequest):
    """
    Chat with health companion AI
    """
    try:
        result = health_companion_service.chat(
            patient_id=request.patient_id,
            message=request.message,
            patient_context=request.patient_context
        )
        
        if not result["success"]:
            raise HTTPException(status_code=500, detail=result.get("error", "Chat failed"))
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/daily-tip")
async def get_daily_tip(request: DailyTipRequest):
    """
    Get personalized daily health tip
    """
    try:
        result = health_companion_service.get_daily_health_tip(
            patient_context=request.patient_context
        )
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/explain-term")
async def explain_term(request: ExplainTermRequest):
    """
    Explain medical term in simple language
    """
    try:
        result = health_companion_service.explain_medical_term(request.term)
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class MedicationReminderRequest(BaseModel):
    medications: List[str] = Field(..., min_length=1, max_length=20)
    patient_context: Optional[Dict[str, Any]] = None

@router.post("/medication-reminders")
async def get_medication_reminders(request: MedicationReminderRequest):
    """
    Generate friendly medication reminder messages for a patient's medication list
    """
    try:
        result = health_companion_service.generate_medication_reminders(
            medications=request.medications,
            patient_context=request.patient_context
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/chat/{patient_id}")
async def clear_chat(patient_id: str):
    """
    Clear chat history for patient
    """
    try:
        health_companion_service.clear_chat_history(patient_id)
        return {"success": True, "message": "Chat history cleared"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
