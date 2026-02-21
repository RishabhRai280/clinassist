import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from services.aws_service import upload_to_s3, transcribe_audio_file, delete_from_s3

router = APIRouter()

@router.post("/transcribe/")
async def transcribe_audio(file: UploadFile = File(...)):
    # Generate a unique file name for S3
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"

    try:
        # Upload file to S3
        s3_uri = upload_to_s3(file.file, unique_filename)
        
        # Start transcription job and get text
        transcript_text = transcribe_audio_file(s3_uri, file_extension)

        # Clean up S3
        delete_from_s3(unique_filename)

        return {"transcript": transcript_text}

    except Exception as e:
        # Attempt to clean up even if it fails later
        try:
            delete_from_s3(unique_filename)
        except Exception:
            pass
        raise HTTPException(status_code=500, detail=str(e))
