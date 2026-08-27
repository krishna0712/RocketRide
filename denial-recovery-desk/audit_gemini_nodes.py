import asyncio
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from rocketride import RocketRideClient

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT.parent / ".env")
PROFILE = "models-gemini-3-6-flash"
ENV_REF = "${ROCKETRIDE_GEMINI_KEY}"

async def main():
    paths = sorted((ROOT / "pipelines").glob("*.pipe"))
    for path in paths:
        pipe = json.loads(path.read_text())
        nodes = [node for node in pipe["components"] if node["provider"] == "llm_gemini"]
        assert nodes, f"{path.name}: no Gemini node"
        for node in nodes:
            assert node["config"]["profile"] == PROFILE
            assert node["config"][PROFILE]["apikey"] == ENV_REF

    for path in paths:
        client = RocketRideClient(uri=os.environ["ROCKETRIDE_URI"], apikey=os.environ["ROCKETRIDE_APIKEY"])
        await client.connect()
        try:
            keys = await client.account.get_environment_keys()
            assert "ROCKETRIDE_GEMINI_KEY" in keys, "server-side key is missing"
            result = await client.use(filepath=str(path), use_existing=True)
            print(f"RESOLVED {path.name}")
        finally:
            await client.disconnect()

asyncio.run(main())
