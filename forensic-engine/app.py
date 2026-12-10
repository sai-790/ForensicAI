
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID

from services.analysis_service import perform_analysis


app = FastAPI(
    title="ForensicAI Engine",
    description="Digital Forensic Analysis System",
    version="1.0.0"
)

UPLOAD_DIR = (
    Path(__file__).resolve().parent.parent
    / "backend" / "uploads"
).resolve()


class AnalysisRequest(BaseModel):
    file_name: UUID
    original_name: str = Field(
        min_length=1, max_length=255
    )
    original_hash: str = Field(
        pattern=r"^[a-fA-F0-9]{64}$"
    )


@app.get("/")
def home():
    return {
        "project": "ForensicAI",
        "service": "Python Forensic Engine",
        "status": "Running",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "engine": "online",
        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    }


@app.post("/analyze")
def analyze_evidence(request: AnalysisRequest):

    file_path = (
        UPLOAD_DIR / str(request.file_name)
    ).resolve()

    if not file_path.is_relative_to(UPLOAD_DIR):
        raise HTTPException(
            status_code=403,
            detail="Invalid evidence path"
        )

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Evidence file not found"
        )

    if file_path.stat().st_size > 50 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Evidence exceeds size limit"
        )

    try:
        return perform_analysis(
            file_path,
            request.original_name,
            request.original_hash
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Forensic analysis failed"
        )
