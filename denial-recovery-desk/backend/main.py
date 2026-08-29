import asyncio
import json
import re
import shutil
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .rocketride_client import ingest_paths, run_master
from .schemas import ClaimAnalysisRequest, IngestRequest

app = FastAPI(title="Denial Recovery Desk", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:3000", "http://localhost:3000", "http://127.0.0.1:5173", "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
EVIDENCE_DIR = Path(__file__).resolve().parents[1] / "data" / "evidence"
app.mount("/evidence-files", StaticFiles(directory=EVIDENCE_DIR), name="evidence-files")

@app.get("/health")
async def health():
    return {"status": "ok", "workflow_engine": "RocketRide"}

@app.post("/claims/analyze")
async def analyze(request: ClaimAnalysisRequest):
    try:
        result = await run_master({"claim_id": request.claim_id, **request.payload})
        answers = result.get("denial_recovery_result", []) if isinstance(result, dict) else []
        errors = [value for value in answers if isinstance(value, str) and "LLM error" in value]
        if errors:
            is_quota = any("429" in value or "RESOURCE_EXHAUSTED" in value for value in errors)
            raise HTTPException(
                status_code=429 if is_quota else 502,
                detail="Gemini quota is temporarily exhausted. Retry later or configure a billed Gemini project." if is_quota else "The AI model could not complete this analysis.",
            )
        return _normalized_recovery_result(result)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"RocketRide execution failed: {exc}") from exc

@app.post("/claims/ingest")
async def ingest(files: list[UploadFile] = File(...)):
    allowed = {".pdf", ".txt", ".json", ".csv"}
    if not files:
        raise HTTPException(status_code=400, detail="At least one document is required.")
    invalid = [item.filename for item in files if Path(item.filename or "").suffix.lower() not in allowed]
    if invalid:
        raise HTTPException(status_code=400, detail=f"Unsupported files: {', '.join(invalid)}")
    try:
        with tempfile.TemporaryDirectory(prefix="drd_ingest_") as folder:
            paths: list[str] = []
            for item in files:
                target = Path(folder) / Path(item.filename or "document.txt").name
                await asyncio.to_thread(_copy_upload, item, target)
                paths.append(str(target))
            return await ingest_paths(paths)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"RocketRide ingestion failed: {exc}") from exc


@app.post("/api/claims/{claim_id}/documents")
async def ingest_claim_documents(
    claim_id: str,
    files: list[UploadFile] = File(...),
    kinds: list[str] = Form(default=[]),
):
    """Extract and index user documents, returning only confirmed ingestion results."""
    allowed = {".pdf", ".txt", ".json", ".csv", ".docx", ".png", ".jpg", ".jpeg", ".tif", ".tiff"}
    if not files:
        raise HTTPException(status_code=400, detail="At least one document is required.")
    invalid = [item.filename for item in files if Path(item.filename or "").suffix.lower() not in allowed]
    if invalid:
        raise HTTPException(status_code=400, detail=f"Unsupported files: {', '.join(invalid)}")
    try:
        with tempfile.TemporaryDirectory(prefix=f"drd_{claim_id}_") as folder:
            paths: list[str] = []
            documents: list[dict[str, object]] = []
            for index, item in enumerate(files):
                name = Path(item.filename or f"document-{index}.txt").name
                target = Path(folder) / name
                await asyncio.to_thread(_copy_upload, item, target)
                paths.append(str(target))
                documents.append({
                    "name": name,
                    "kind": kinds[index] if index < len(kinds) else "Supporting evidence",
                    "characters": 0,
                })
            ingestion = await ingest_paths(paths)
            sources = ingestion.get("sources", []) if isinstance(ingestion, dict) else []
            return {"claimId": claim_id, "documents": documents, "sources": sources}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Document extraction or indexing failed: {exc}") from exc

@app.post("/claims/ingest-paths")
async def ingest_server_paths(request: IngestRequest):
    try:
        return await ingest_paths(request.paths)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"RocketRide ingestion failed: {exc}") from exc

def _copy_upload(item: UploadFile, target: Path) -> None:
    item.file.seek(0)
    with target.open("wb") as output:
        shutil.copyfileobj(item.file, output)


def _normalized_recovery_result(result: object) -> object:
    """Return the final structured answer instead of RocketRide's answer envelope."""
    if not isinstance(result, dict):
        return result
    answers = result.get("denial_recovery_result")
    if not isinstance(answers, list):
        return result
    for answer in reversed(answers):
        if isinstance(answer, dict) and "recovery_assessment" in answer:
            return answer
        if isinstance(answer, str):
            match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", answer, re.DOTALL)
            candidate = match.group(1) if match else answer.strip()
            try:
                parsed = json.loads(candidate)
            except json.JSONDecodeError:
                continue
            if isinstance(parsed, dict) and "recovery_assessment" in parsed:
                return parsed
    raise HTTPException(status_code=502, detail="RocketRide returned no structured recovery assessment.")
