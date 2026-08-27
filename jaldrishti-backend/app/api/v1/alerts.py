from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.alert import Alert

from app.schemas.alert import AlertResponse


router = APIRouter(
    prefix="/alerts",
    tags=["Risk Alerts"]
)


@router.get(
    "/",
    response_model=list[AlertResponse]
)
def get_alerts(
    unresolved_only: bool = True,
    db: Session = Depends(get_db)
):

    query = db.query(Alert)

    if unresolved_only:
        query = query.filter(
            Alert.is_resolved == False
        )

    return (
        query
        .order_by(Alert.created_at.desc())
        .all()
    )


@router.put(
    "/{alert_id}/resolve",
    response_model=AlertResponse
)
def resolve_alert(
    alert_id: int,
    db: Session = Depends(get_db)
):

    alert = db.get(
        Alert,
        alert_id
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Alert not found"
        )

    alert.is_resolved = True

    db.commit()
    db.refresh(alert)

    return alert