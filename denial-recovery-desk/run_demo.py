import asyncio
import json
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT.parent / ".env")

from backend.rocketride_client import run_master

async def main():
    request = json.loads((ROOT / "data/demo-request.json").read_text())
    result = await run_master({"claim_id": request["claim_id"], **request["payload"]})
    print(json.dumps(result, indent=2, default=str))

if __name__ == "__main__":
    asyncio.run(main())
