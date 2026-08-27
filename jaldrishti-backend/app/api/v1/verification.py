from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.project import Project
from app.models.verification import Verification

from app.schemas.verification import (
    VerificationResponse
)

from app.services.verification_service import (
    verification_service
)


router = APIRouter(
    prefix="/verification",
    tags=["Verification Intelligence"]
)


@router.post(
    "/project/{project_id}",
    response_model=VerificationResponse
)
def verify_project(
    project_id: int,

    ndvi_change: float | None = Query(
        default=None,
        description="Change in NDVI between before and after analysis"
    ),

    water_change_percent: float | None = Query(
        default=None,
        description="Percentage change in water coverage"
    ),

    db: Session = Depends(get_db)
):

    project = db.get(
        Project,
        project_id
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    verification = (
        verification_service.verify_project(
            db=db,
            project=project,
            ndvi_change=ndvi_change,
            water_change_percent=(
                water_change_percent
            )
        )
    )

    return verification


@router.get(
    "/project/{project_id}/history",
    response_model=list[VerificationResponse]
)
def get_verification_history(
    project_id: int,
    db: Session = Depends(get_db)
):

    project = db.get(
        Project,
        project_id
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    verifications = (
        db.query(Verification)
        .filter(
            Verification.project_id == project_id
        )
        .order_by(
            Verification.created_at.desc()
        )
        .all()
    )

    return verifications