from datetime import datetime

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.field_evidence import FieldEvidence
from app.models.project import Project

from app.schemas.evidence import EvidenceResponse
from app.services.evidence_service import evidence_service


router = APIRouter(
    prefix="/evidence",
    tags=["Field Evidence"]
)


@router.post(
    "/upload",
    response_model=EvidenceResponse,
    status_code=status.HTTP_201_CREATED
)
def upload_evidence(
    project_id: int = Form(...),

    file: UploadFile = File(...),

    latitude: float | None = Form(None),

    longitude: float | None = Form(None),

    description: str | None = Form(None),

    captured_at: datetime | None = Form(None),

    db: Session = Depends(get_db)
):

    project = db.get(
        Project,
        project_id
    )

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    if not file.content_type:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file"
        )

    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only image files are allowed"
        )

    evidence = evidence_service.create_evidence(
        db=db,
        project=project,
        file=file,
        latitude=latitude,
        longitude=longitude,
        description=description,
        captured_at=captured_at
    )

    return evidence


@router.get(
    "/project/{project_id}",
    response_model=list[EvidenceResponse]
)
def get_project_evidence(
    project_id: int,
    db: Session = Depends(get_db)
):

    project = db.get(
        Project,
        project_id
    )

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    evidence_list = (
        db.query(FieldEvidence)
        .filter(
            FieldEvidence.project_id == project_id
        )
        .order_by(
            FieldEvidence.created_at.desc()
        )
        .all()
    )

    return evidence_list


@router.get(
    "/{evidence_id}",
    response_model=EvidenceResponse
)
def get_evidence(
    evidence_id: int,
    db: Session = Depends(get_db)
):

    evidence = db.get(
        FieldEvidence,
        evidence_id
    )

    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evidence not found"
        )

    return evidence