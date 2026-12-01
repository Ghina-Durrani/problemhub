"""Rate limiting (slowapi). Limits per docs/05-API_SPEC.md."""

import jwt
from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request

from app.core.config import settings

# key_style="endpoint": count per endpoint (function), not per URL. With the default ("url"),
# /problems/a/analysis/retry and /problems/b/analysis/retry would get separate budgets, letting
# one user bypass "3 retries/hour" by spreading requests over many problems.
limiter = Limiter(
    key_func=get_remote_address, key_style="endpoint", enabled=settings.rate_limit_enabled
)

AUTH_LIMIT = "10/minute"
ANALYSIS_RETRY_LIMIT = "3/hour"


def user_or_ip_key(request: Request) -> str:
    """Rate-limit per signed-in user (from a valid app JWT), otherwise per IP address."""
    header = request.headers.get("authorization", "")
    if header.lower().startswith("bearer "):
        try:
            claims = jwt.decode(
                header[7:], settings.jwt_secret, algorithms=["HS256"], issuer="problemhub-api"
            )
            return f"user:{claims['sub']}"
        except (jwt.PyJWTError, KeyError):
            pass
    return f"ip:{get_remote_address(request)}"
