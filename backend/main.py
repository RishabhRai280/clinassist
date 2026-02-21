from dotenv import load_dotenv

# Load env variables before importing services that use them
load_dotenv()

from fastapi import FastAPI
from api.api_router import api_router

app = FastAPI(
    title="Cavista Hackathon API",
)

app.include_router(api_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Cavista Hackathon API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
