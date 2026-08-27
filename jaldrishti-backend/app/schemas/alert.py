from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AlertResponse(BaseModel):

    id: int

    project_id: int

    alert_type: str

    severity: str

    title: str

    message: str

    is_resolved: bool

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )