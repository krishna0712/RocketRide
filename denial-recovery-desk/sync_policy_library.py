"""Fetch allowlisted public policy sources and prepare them for RocketRide ingestion."""

import argparse
import asyncio
import hashlib
import json
import re
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from backend.rocketride_client import ingest_paths

SOURCES = [
    "https://www.cms.gov/medicare-coverage-database/search.aspx",
    "https://www.cms.gov/regulations-and-guidance/guidance/manuals/downloads/clm104c29.pdf",
    "https://ams-gateway.uhcprovider.com/en/policies-protocols/commercial-policies/commercial-medical-drug-policies.html",
    "https://www.anthem.com/provider/policies/clinical-guidelines/",
]
ALLOWED_HOSTS = {"www.cms.gov", "cms.gov", "ams-gateway.uhcprovider.com", "www.anthem.com"}


def fetch(url: str, destination: Path) -> dict[str, object]:
    if urlparse(url).hostname not in ALLOWED_HOSTS:
        raise ValueError(f"Source host is not allowlisted: {url}")
    request = Request(url, headers={"User-Agent": "DenialRecoveryDeskPolicySync/1.0"})
    with urlopen(request, timeout=30) as response:
        payload = response.read()
        content_type = response.headers.get_content_type()
    suffix = ".pdf" if content_type == "application/pdf" or url.lower().endswith(".pdf") else ".txt"
    path = destination / f"{hashlib.sha256(url.encode()).hexdigest()[:16]}{suffix}"
    if suffix == ".txt":
        text = payload.decode("utf-8", errors="replace")
        text = unescape(re.sub(r"<[^>]+>", " ", text))
        payload = re.sub(r"\s+", " ", text).strip().encode("utf-8")
    path.write_bytes(payload)
    return {
        "url": url,
        "path": str(path),
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "sha256": hashlib.sha256(payload).hexdigest(),
        "bytes": len(payload),
    }


async def main(ingest: bool) -> None:
    destination = Path(__file__).resolve().parent / "data" / "policies" / "web"
    destination.mkdir(parents=True, exist_ok=True)
    records = [fetch(url, destination) for url in SOURCES]
    (destination / "manifest.json").write_text(json.dumps(records, indent=2), encoding="utf-8")
    if ingest:
        await ingest_paths([record["path"] for record in records])
    print(f"Stored {len(records)} authoritative policy sources in {destination}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--ingest", action="store_true", help="Index downloaded sources in RocketRide")
    asyncio.run(main(parser.parse_args().ingest))
