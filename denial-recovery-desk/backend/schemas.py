from typing import Any
from pydantic import BaseModel, Field

class ClaimAnalysisRequest(BaseModel):
    claim_id: str = Field(min_length=1)
    payload: dict[str, Any]

class IngestRequest(BaseModel):
    paths: list[str] = Field(min_length=1)

