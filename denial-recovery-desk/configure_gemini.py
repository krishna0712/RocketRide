import asyncio
import getpass
import os
from pathlib import Path

from dotenv import load_dotenv
from rocketride import RocketRideClient

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

async def main():
    key = getpass.getpass("Gemini API key: ").strip()
    if not key:
        raise SystemExit("No key supplied")
    client = RocketRideClient(uri=os.environ["ROCKETRIDE_URI"], apikey=os.environ["ROCKETRIDE_APIKEY"])
    await client.connect()
    try:
        current = await client.account.get_env("user")
        current["ROCKETRIDE_GEMINI_KEY"] = key
        await client.account.set_env("user", current)
        names = await client.account.get_environment_keys()
        if "ROCKETRIDE_GEMINI_KEY" not in names:
            raise RuntimeError("Gemini key was not visible after update")
        print("Gemini key configured at user scope (value not displayed).")
    finally:
        await client.disconnect()

asyncio.run(main())
