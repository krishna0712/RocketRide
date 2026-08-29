import asyncio
import hashlib
import json
import time
from rocketride import RocketRideClient
from rocketride.schema import Question
from .config import settings

_CACHE_TTL_SECONDS = 3600
_CACHE_MAX_ITEMS = 128
_analysis_cache: dict[str, tuple[float, dict]] = {}
_inflight: dict[str, asyncio.Task] = {}

def _payload_key(payload: dict) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()

async def _execute_master(payload: dict) -> dict:
    client = RocketRideClient(uri=settings.rocketride_uri, apikey=settings.rocketride_apikey)
    await client.connect()
    try:
        task = await client.use(filepath=str(settings.master_pipeline), use_existing=True)
        token = task["token"] if isinstance(task, dict) else task
        question = Question(expectJson=True)
        question.addQuestion(json.dumps(payload, separators=(",", ":")))
        return await client.chat(token=token, question=question)
    finally:
        await client.disconnect()

async def run_master(payload: dict) -> dict:
    key = _payload_key(payload)
    now = time.monotonic()
    cached = _analysis_cache.get(key)
    if cached and now - cached[0] < _CACHE_TTL_SECONDS:
        return cached[1]
    task = _inflight.get(key)
    if task is None:
        task = asyncio.create_task(_execute_master(payload))
        _inflight[key] = task
    try:
        result = await task
        if len(_analysis_cache) >= _CACHE_MAX_ITEMS:
            oldest = min(_analysis_cache, key=lambda item: _analysis_cache[item][0])
            _analysis_cache.pop(oldest, None)
        _analysis_cache[key] = (time.monotonic(), result)
        return result
    finally:
        if _inflight.get(key) is task:
            _inflight.pop(key, None)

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
