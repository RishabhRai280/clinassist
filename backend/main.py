from dotenv import load_dotenv

# Load env variables before importing services that use them
load_dotenv()

from fastapi import FastAPI
from api.api_router import api_router

from db.database import engine, Base
# from models import User, Patient, Doctor, Appointment, Transcript, ExtractedEMR, ICDCode, ConsultationICD, TreatmentSuggestion
app = FastAPI(
    title="Cavista Hackathon API - Medical Intelligence",
    description="AI-powered medical transcription and EMR extraction system",
    version="1.0.0"
)

app.include_router(api_router)
@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)

@app.get("/")
def read_root():
    return {"message": "Welcome to Cavista Hackathon API - Medical Intelligence System"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "database": "connected"}
