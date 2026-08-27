from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.watershed import Watershed

from app.schemas.watershed import (
    WatershedCreate,
    WatershedResponse,
    WatershedUpdate
)

from app.schemas.dashboard import (
    WatershedHealthResponse
)

from app.services.watershed_health_service import (
    watershed_health_service
)


# ---------------------------------
# ROUTER
# ---------------------------------

router = APIRouter(
    prefix="/watersheds",
    tags=["Watersheds"]
)


# ---------------------------------
# CREATE WATERSHED
# ---------------------------------

@router.post(
    "/",
    response_model=WatershedResponse,
    status_code=status.HTTP_201_CREATED
)
def create_watershed(
    watershed: WatershedCreate,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(Watershed)
        .filter(
            Watershed.watershed_code
            == watershed.watershed_code
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Watershed code already exists"
        )

    db_watershed = Watershed(
        **watershed.model_dump()
    )

    db.add(db_watershed)

    db.commit()

    db.refresh(db_watershed)

    return db_watershed


# ---------------------------------
# GET ALL WATERSHEDS
# ---------------------------------

@router.get(
    "/",
    response_model=list[WatershedResponse]
)
def get_watersheds(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):

    watersheds = (
        db.query(Watershed)
        .offset(skip)
        .limit(limit)
        .all()
    )

    return watersheds


# ---------------------------------
# WATERSHED HEALTH
# IMPORTANT:
# This must come BEFORE "/{watershed_id}"
# ---------------------------------

@router.get(
    "/{watershed_id}/health",
    response_model=WatershedHealthResponse
)
def get_watershed_health(
    watershed_id: int,
    db: Session = Depends(get_db)
):

    watershed = db.get(
        Watershed,
        watershed_id
    )

    if not watershed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watershed not found"
        )

    return watershed_health_service.calculate_health(
        db=db,
        watershed=watershed
    )


# ---------------------------------
# GET SINGLE WATERSHED
# ---------------------------------

@router.get(
    "/{watershed_id}",
    response_model=WatershedResponse
)
def get_watershed(
    watershed_id: int,
    db: Session = Depends(get_db)
):

    watershed = db.get(
        Watershed,
        watershed_id
    )

    if not watershed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watershed not found"
        )

    return watershed


# ---------------------------------
# UPDATE WATERSHED
# ---------------------------------

@router.put(
    "/{watershed_id}",
    response_model=WatershedResponse
)
def update_watershed(
    watershed_id: int,
    update_data: WatershedUpdate,
    db: Session = Depends(get_db)
):

    watershed = db.get(
        Watershed,
        watershed_id
    )

    if not watershed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watershed not found"
        )

    update_dict = update_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_dict.items():

        setattr(
            watershed,
            key,
            value
        )

    db.commit()

    db.refresh(watershed)

    return watershed


# ---------------------------------
# DELETE WATERSHED
# ---------------------------------

@router.delete(
    "/{watershed_id}",
    status_code=status.HTTP_200_OK
)
def delete_watershed(
    watershed_id: int,
    db: Session = Depends(get_db)
):

    watershed = db.get(
        Watershed,
        watershed_id
    )

    if not watershed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Watershed not found"
        )

    db.delete(watershed)

    db.commit()

    return {
        "success": True,
        "message": "Watershed deleted successfully"
    }