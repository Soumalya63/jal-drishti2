from fastapi import APIRouter

from app.api.v1 import (
    alerts,
    dashboard,
    evidence,
    projects,
    satellite,
    verification,
    watersheds
)


api_router = APIRouter()

@api_router.get("/health")
def health_check():
    return {
        "success": True,
        "message": "JALDRISHTI AI Backend is running"
    }


api_router.include_router(watersheds.router)

api_router.include_router(projects.router)

api_router.include_router(evidence.router)

api_router.include_router(
    satellite.router
)

api_router.include_router(
    verification.router
)

api_router.include_router(
    alerts.router
)
api_router.include_router(
    dashboard.router
)