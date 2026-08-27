from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.database.base import Base
from app.database.session import engine

# Import models so SQLAlchemy registers them
import app.models


@asynccontextmanager
async def lifespan(app: FastAPI):

    # Create upload directory
    Path(settings.UPLOAD_DIR).mkdir(
        parents=True,
        exist_ok=True
    )

    # Create all registered database tables
    Base.metadata.create_all(
        bind=engine
    )

    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-Enabled Geospatial Watershed Intelligence "
        "and Impact Verification Platform"
    ),
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX
)


@app.get("/")
def root():
    return {
        "project": "JALDRISHTI AI",
        "status": "running",
        "api_version": settings.APP_VERSION,
        "docs": "/docs"
    }