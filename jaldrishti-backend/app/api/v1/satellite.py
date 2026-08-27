from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.database.session import get_db

from app.models.project import Project
from app.models.satellite_analysis import (
    SatelliteAnalysis
)

from app.schemas.satellite import (
    SatelliteAnalysisCreate,
    SatelliteAnalysisResponse
)

from app.services.satellite_service import (
    satellite_service
)


router = APIRouter(
    prefix="/satellite",
    tags=["Satellite Intelligence"]
)


@router.post(
    "/project/{project_id}/analyze",
    response_model=SatelliteAnalysisResponse
)
def analyze_project_satellite_data(
    project_id: int,
    data: SatelliteAnalysisCreate,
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

    analysis = (
        satellite_service.analyze_project(
            db=db,
            project=project,
            data=data
        )
    )

    return analysis


@router.get(
    "/project/{project_id}",
    response_model=list[
        SatelliteAnalysisResponse
    ]
)
def get_project_satellite_history(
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

    return (
        db.query(SatelliteAnalysis)
        .filter(
            SatelliteAnalysis.project_id
            == project_id
        )
        .order_by(
            SatelliteAnalysis.created_at.desc()
        )
        .all()
    )