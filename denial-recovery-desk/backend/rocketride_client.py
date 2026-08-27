import json
from rocketride import RocketRideClient
from rocketride.schema import Question
from .config import settings

async def run_master(payload: dict) -> dict:
    client = RocketRideClient(uri=settings.rocketride_uri, apikey=settings.rocketride_apikey)
    await client.connect()
    try:
        task = await client.use(filepath=str(settings.master_pipeline), use_existing=True)
        token = task["token"] if isinstance(task, dict) else task
        question = Question(expectJson=True)
        question.addQuestion(json.dumps(payload))
        result = await client.chat(token=token, question=question)
        return result
    finally:
        await client.disconnect()

async def ingest_paths(paths: list[str]) -> dict:
    pipeline = settings.master_pipeline.parent / "claim_ingestion.pipe"
    client = RocketRideClient(uri=settings.rocketride_uri, apikey=settings.rocketride_apikey)
    await client.connect()
    try:
        task = await client.use(filepath=str(pipeline), use_existing=True)
        token = task["token"] if isinstance(task, dict) else task
        return await client.send_files(paths, token)
    finally:
        await client.disconnect()
