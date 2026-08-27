import asyncio, json, os
from pathlib import Path
from dotenv import load_dotenv
from rocketride import RocketRideClient

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT.parent / ".env")
PROJECT_ID = json.loads((ROOT / "pipelines/denial_recovery_desk.pipe").read_text())["project_id"]

async def main():
    client = RocketRideClient(uri=os.environ["ROCKETRIDE_URI"], apikey=os.environ["ROCKETRIDE_APIKEY"])
    await client.connect()
    try:
        task = await client.use(filepath=str(ROOT / "pipelines/denial_recovery_desk.pipe"), use_existing=True)
        token = task["token"] if isinstance(task, dict) else task
        await client.terminate(token)
        stopped = 1
        print(f"Stopped {stopped} stale master task(s).")
    finally:
        await client.disconnect()

asyncio.run(main())
