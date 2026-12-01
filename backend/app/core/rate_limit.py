"""Rate limiting (slowapi). Limits per docs/05-API_SPEC.md."""

from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import settings

limiter = Limiter(key_func=get_remote_address, enabled=settings.rate_limit_enabled)

AUTH_LIMIT = "10/minute"
