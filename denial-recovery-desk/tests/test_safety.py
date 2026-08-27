import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def test_demo_is_synthetic():
    claim = json.loads((ROOT / "data/claims/CLM-1001.json").read_text())
    assert claim["synthetic"] is True
    assert claim["claim_id"] == "CLM-1001"

def test_master_enforces_human_review():
    text = (ROOT / "pipelines/denial_recovery_desk.pipe").read_text()
    assert "Always require human review" in text
    assert "never authorize submission" in text

def test_unique_pipeline_ids_and_known_providers():
    catalog = json.loads((ROOT.parent / ".rocketride/services-catalog.json").read_text())
    rows = catalog if isinstance(catalog, list) else catalog.get("services", catalog.get("rows", []))
    known = {row["name"] for row in rows}
    project_ids = set()
    for path in (ROOT / "pipelines").glob("*.pipe"):
        pipe = json.loads(path.read_text())
        assert pipe["project_id"] not in project_ids
        project_ids.add(pipe["project_id"])
        assert all(node["provider"] in known for node in pipe["components"])
