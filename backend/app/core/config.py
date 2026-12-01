"""Application settings, read only from environment variables (or a local .env file)."""

from functools import lru_cache
from typing import Literal

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Audience used for locally-signed mock Google ID tokens (AUTH_MODE=mock). Not a secret.
MOCK_GOOGLE_AUDIENCE = "problemhub-mock-client"
MOCK_GOOGLE_ISSUER = "https://mock-google.problemhub.local"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        # Root .env when running from backend/, or backend/.env; real env vars always win.
        env_file=("../.env", ".env"),
        extra="ignore",
    )

    environment: Literal["development", "test", "production"] = "development"
    database_url: str

    # ---- Auth ----
    # "google": verify real Google ID tokens (needs GOOGLE_CLIENT_ID).
    # "mock":   verify ID tokens signed locally with MOCK_GOOGLE_SECRET (dev/test only).
    auth_mode: Literal["google", "mock"] = "google"
    google_client_id: str = ""
    mock_google_secret: str = ""
    jwt_secret: str
    jwt_expire_minutes: int = 60

    frontend_origin: str = "http://localhost:3000"

    # ---- AI (Phase 4) ----
    anthropic_api_key: str = ""
    ai_model: str = ""

    # ---- Email (Phase 6) ----
    resend_api_key: str = ""
    email_from: str = "ProblemHub <noreply@example.com>"

    log_level: str = "INFO"
    rate_limit_enabled: bool = True

    @model_validator(mode="after")
    def _check_security(self) -> "Settings":
        """Fail fast on insecure configuration instead of running with it."""
        if len(self.jwt_secret) < 32 or self.jwt_secret.startswith("change_me"):
            raise ValueError("JWT_SECRET must be a random string of at least 32 characters")
        if not 5 <= self.jwt_expire_minutes <= 24 * 60:
            raise ValueError("JWT_EXPIRE_MINUTES must be between 5 and 1440")
        if self.auth_mode == "mock":
            if self.environment == "production":
                raise ValueError("AUTH_MODE=mock is not allowed when ENVIRONMENT=production")
            if len(self.mock_google_secret) < 32:
                raise ValueError("AUTH_MODE=mock requires MOCK_GOOGLE_SECRET (>= 32 chars)")
        if self.auth_mode == "google" and not self.google_client_id:
            raise ValueError("AUTH_MODE=google requires GOOGLE_CLIENT_ID")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]  # values come from env


settings = get_settings()
