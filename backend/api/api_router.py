from fastapi import APIRouter
from api.endpoints import transcribe

api_router = APIRouter()
api_router.include_router(transcribe.router, tags=["transcribe"])
