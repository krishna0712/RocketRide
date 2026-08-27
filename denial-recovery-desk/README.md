# Denial Recovery Desk

Synthetic healthcare denial decision support orchestrated by RocketRide. It does not diagnose, make final clinical decisions, or submit appeals. Every result requires a coder, clinician, or billing-analyst review.

## Pipelines

- `claim_ingestion.pipe`: webhook/file input → parser/OCR → PII masking → structured extraction.
- `denial_analysis.pipe`: chat input with grounded denial classification and appealability analysis.
- `evidence_retrieval.pipe`: MiniLM query embedding → managed RocketRide vector search → Gemini evidence synthesis.
- `recovery_assessment.pipe`: explicit, non-ML 100-point recovery heuristic.
- `appeal_generation.pipe`: cited draft generation with submission disabled.
- `denial_recovery_desk.pipe`: master evidence-chain, deadline, routing, assessment, and appeal result.

Actual catalog providers are used throughout. Gemini 3.6 Flash (`models-gemini-3-6-flash`) is the configured generation model; `embedding_transformer` profile `miniLM` is the local embedding default. Production should move prompts into controlled/versioned assets and ingest policy/clinical/history corpora into separate collections with metadata filters.

## Setup

From the repository root:

```powershell
python -m venv denial-recovery-desk/.venv
denial-recovery-desk/.venv/Scripts/pip install -r denial-recovery-desk/requirements.txt
denial-recovery-desk/.venv/Scripts/python denial-recovery-desk/check.py --server
denial-recovery-desk/.venv/Scripts/uvicorn backend.main:app --app-dir denial-recovery-desk --reload
```

The workspace-managed `.env` supplies the development `ROCKETRIDE_URI` and `ROCKETRIDE_APIKEY`. Configure Gemini credentials in RocketRide's server-side environment; do not commit them. `.env.example` documents model knobs.

## Demo

Combine the five synthetic CLM-1001 inputs under `data/` into the request payload and call:

```powershell
curl.exe -X POST http://127.0.0.1:8000/claims/analyze -H "Content-Type: application/json" --data-binary "@denial-recovery-desk/data/demo-request.json"
```

The policy exception, clinical emergency documentation, and similar cases should lead the model to recommend appeal, draft it, and require clinician/coder approval. The recommendation is produced from supplied evidence, not a hard-coded claim result.

## Limitations

The score is a documented heuristic, not a trained predictor. The demo corpus is synthetic and small, so it cannot establish statistical significance. OCR/LLM/PII detection require human quality checks. No payer portal, EHR, submission, notification, or production identity/access integration is included.

Future work: calibrated XGBoost/LightGBM scoring on governed outcomes, insurer-specific learning, hybrid retrieval and reranking, deadline alerts, EHR/EDI integrations, analytics, and reviewer-feedback learning.
