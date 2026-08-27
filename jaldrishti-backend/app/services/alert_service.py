from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.project import Project


class AlertService:

    def create_risk_alert(
        self,
        db: Session,
        project: Project,
        risk_result: dict,
        verification_score: float
    ) -> Alert | None:

        # Do not create alerts for low-risk projects
        if risk_result["risk_level"] == "LOW":
            return None

        existing_alert = (
            db.query(Alert)
            .filter(
                Alert.project_id == project.id,
                Alert.is_resolved == False,
                Alert.alert_type == "VERIFICATION_RISK"
            )
            .first()
        )

        # Prevent duplicate unresolved alerts
        if existing_alert:
            return existing_alert

        alert = Alert(
            project_id=project.id,

            alert_type="VERIFICATION_RISK",

            severity=risk_result["priority"],

            title=(
                f"Verification Attention Required: "
                f"{project.project_code}"
            ),

            message=(
                f"Verification score: "
                f"{verification_score}/100. "
                f"Risk level: "
                f"{risk_result['risk_level']}. "
                f"Reason: "
                f"{risk_result['reason']}"
            )
        )

        db.add(alert)
        db.commit()
        db.refresh(alert)

        return alert


alert_service = AlertService()