from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[1]

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(ROOT.parent / ".env", ROOT / ".env"), extra="ignore")
    rocketride_uri: str
    rocketride_apikey: str
    master_pipeline: Path = ROOT / "pipelines" / "denial_recovery_desk.pipe"

settings = Settings()
