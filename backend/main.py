from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import emr_router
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

# Include routers
app.include_router(emr_router)

@app.get("/")
def read_root():
    return {
        "message": "Smart EMR & Diagnostic Assistant API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "extract": "/api/v1/extract-emr",
            "docs": "/docs"
        }
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gemini_configured": settings.is_configured
    }
