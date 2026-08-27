import asyncio
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def static_checks() -> list[Path]:
    catalog = json.loads((ROOT.parent / ".rocketride/services-catalog.json").read_text())
    rows = catalog if isinstance(catalog, list) else catalog.get("services", catalog.get("rows", []))
    known = {row["name"] for row in rows}
    paths = sorted((ROOT / "pipelines").glob("*.pipe"))
    ids: set[str] = set()
    for path in paths:
        pipe = json.loads(path.read_text())
        assert next(iter(pipe)) == "components", f"{path.name}: components must be first"
        assert pipe["project_id"] not in ids, f"{path.name}: duplicate project_id"
        ids.add(pipe["project_id"])
        unknown = {c["provider"] for c in pipe["components"]} - known
        assert not unknown, f"{path.name}: unknown providers {unknown}"
    return paths

async def server_checks(paths: list[Path]) -> None:
    from dotenv import load_dotenv
    from rocketride import RocketRideClient
    load_dotenv(ROOT.parent / ".env")
    client = RocketRideClient(uri=os.environ["ROCKETRIDE_URI"], apikey=os.environ["ROCKETRIDE_APIKEY"])
    await client.connect()
    try:
        for path in paths:
            pipeline = json.loads(path.read_text())
            result = await client.validate(pipeline=pipeline)
            print(f"VALID {path.name}: {result}")
    finally:
        await client.disconnect()

if __name__ == "__main__":
    checked = static_checks()
    print(f"Static checks passed for {len(checked)} pipelines")
    if "--server" in sys.argv:
        asyncio.run(server_checks(checked))
