"""Application settings, read only from environment variables (or a local .env file)."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        # Root .env when running from backend/, or backend/.env; real env vars always win.
        env_file=("../.env", ".env"),
        extra="ignore",
    )

    environment: str = "development"  # development | test | production
    database_url: str

    # Auth (used from Phase 1)
    jwt_secret: str = ""
    jwt_expire_minutes: int = 60
    google_client_id: str = ""

    frontend_origin: str = "http://localhost:3000"

    # AI (Phase 4)
    anthropic_api_key: str = ""
    ai_model: str = ""

    # Email (Phase 6)
    resend_api_key: str = ""
    email_from: str = "ProblemHub <noreply@example.com>"

    log_level: str = "INFO"


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]  # values come from env


settings = get_settings()
