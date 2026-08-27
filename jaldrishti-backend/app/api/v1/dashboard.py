from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database.session import get_db

from app.schemas.dashboard import (
    DashboardOverviewResponse
)

from app.services.dashboard_service import (
    dashboard_service
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard Intelligence"]
)


@router.get(
    "/overview",
    response_model=DashboardOverviewResponse
)
def get_dashboard_overview(
    db: Session = Depends(get_db)
):

    return dashboard_service.get_overview(
        db=db
    )