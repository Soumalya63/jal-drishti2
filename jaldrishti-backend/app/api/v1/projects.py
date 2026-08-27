from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.project import Project
from app.models.watershed import Watershed

from app.schemas.project import (
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
    ProjectIntelligenceResponse
)

from app.services.project_intelligence_service import (
    project_intelligence_service
)


router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


# ============================================================
# CREATE PROJECT
# ============================================================

@router.post(
    "/",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED
)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db)
):

    watershed = db.get(
        Watershed,
        project.watershed_id
    )

    if not watershed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watershed not found"
        )

    existing = (
        db.query(Project)
        .filter(
            Project.project_code ==
            project.project_code
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project code already exists"
        )

    db_project = Project(
        **project.model_dump()
    )

    db.add(db_project)

    db.commit()

    db.refresh(db_project)

    return db_project


# ============================================================
# GET ALL PROJECTS
# ============================================================

@router.get(
    "/",
    response_model=list[ProjectResponse]
)
def get_projects(
    watershed_id: int | None = None,
    status_filter: str | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):

    query = db.query(Project)

    if watershed_id is not None:

        query = query.filter(
            Project.watershed_id ==
            watershed_id
        )

    if status_filter is not None:

        query = query.filter(
            Project.status ==
            status_filter
        )

    projects = (
        query
        .offset(skip)
        .limit(limit)
        .all()
    )

    return projects


# ============================================================
# PROJECT INTELLIGENCE
# IMPORTANT: THIS MUST COME BEFORE /{project_id}
# ============================================================

@router.get(
    "/{project_id}/intelligence",
    response_model=ProjectIntelligenceResponse
)
def get_project_intelligence(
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

    return (
        project_intelligence_service
        .get_project_intelligence(
            db=db,
            project=project
        )
    )


# ============================================================
# GET SINGLE PROJECT
# ============================================================

@router.get(
    "/{project_id}",
    response_model=ProjectResponse
)
def get_project(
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

    return project


# ============================================================
# UPDATE PROJECT
# ============================================================

@router.put(
    "/{project_id}",
    response_model=ProjectResponse
)
def update_project(
    project_id: int,
    update_data: ProjectUpdate,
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

    update_dict = update_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_dict.items():

        setattr(
            project,
            key,
            value
        )

    db.commit()

    db.refresh(project)

    return project


# ============================================================
# DELETE PROJECT
# ============================================================

@router.delete(
    "/{project_id}"
)
def delete_project(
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

    db.delete(project)

    db.commit()

    return {
        "success": True,
        "message": "Project deleted successfully"
    }