from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health
from app.core.config import settings
from app.core.logging import configure_logging

configure_logging()

app = FastAPI(title="ProblemHub API", version="0.1.0")

# CORS locked to the frontend origin only.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(health.router)

# All feature routers are mounted under /api/v1 (added phase by phase).
api_router = APIRouter(prefix="/api/v1")
app.include_router(api_router)
