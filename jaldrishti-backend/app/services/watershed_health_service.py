from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.project import Project
from app.models.satellite_analysis import SatelliteAnalysis
from app.models.verification import Verification
from app.models.watershed import Watershed


class WatershedHealthService:

    def calculate_health(
        self,
        db: Session,
        watershed: Watershed
    ) -> dict:

        # ---------------------------------
        # 1. GET ALL PROJECTS
        # ---------------------------------

        projects = (
            db.query(Project)
            .filter(
                Project.watershed_id == watershed.id
            )
            .all()
        )

        total_projects = len(projects)

        if total_projects == 0:
            return {
                "watershed_id": watershed.id,
                "health_score": 0.0,
                "status": "NO_PROJECT_DATA",
                "breakdown": {
                    "verification_score": 0.0,
                    "satellite_impact_score": 0.0,
                    "risk_score": 0.0,
                    "project_coverage_score": 0.0
                },
                "summary": {
                    "total_projects": 0,
                    "verified_projects": 0,
                    "high_risk_projects": 0
                }
            }

        project_ids = [
            project.id
            for project in projects
        ]

        # ---------------------------------
        # 2. VERIFICATION INTELLIGENCE
        # ---------------------------------

        verification_scores = []

        verified_projects = 0

        for project_id in project_ids:

            latest_verification = (
                db.query(Verification)
                .filter(
                    Verification.project_id == project_id
                )
                .order_by(
                    Verification.created_at.desc()
                )
                .first()
            )

            if latest_verification:

                verification_scores.append(
                    latest_verification.verification_score
                )

                if (
                    latest_verification.status
                    == "VERIFIED"
                ):
                    verified_projects += 1

        if verification_scores:

            average_verification_score = round(
                sum(verification_scores)
                / len(verification_scores),
                2
            )

        else:

            average_verification_score = 0.0


        # ---------------------------------
        # 3. SATELLITE IMPACT INTELLIGENCE
        # ---------------------------------

        satellite_scores = []

        for project_id in project_ids:

            latest_satellite = (
                db.query(SatelliteAnalysis)
                .filter(
                    SatelliteAnalysis.project_id
                    == project_id
                )
                .order_by(
                    SatelliteAnalysis.created_at.desc()
                )
                .first()
            )

            if not latest_satellite:
                continue

            impact_score = 50.0

            # NDVI contribution
            if (
                latest_satellite.ndvi_change
                is not None
            ):

                if (
                    latest_satellite.ndvi_change
                    >= 0.20
                ):
                    impact_score += 25

                elif (
                    latest_satellite.ndvi_change
                    >= 0.10
                ):
                    impact_score += 18

                elif (
                    latest_satellite.ndvi_change
                    > 0
                ):
                    impact_score += 10

                elif (
                    latest_satellite.ndvi_change
                    < -0.10
                ):
                    impact_score -= 20

            # Water contribution
            if (
                latest_satellite.water_change_percent
                is not None
            ):

                if (
                    latest_satellite.water_change_percent
                    >= 20
                ):
                    impact_score += 25

                elif (
                    latest_satellite.water_change_percent
                    >= 10
                ):
                    impact_score += 15

                elif (
                    latest_satellite.water_change_percent
                    > 0
                ):
                    impact_score += 8

                elif (
                    latest_satellite.water_change_percent
                    < -10
                ):
                    impact_score -= 15

            impact_score = max(
                0,
                min(100, impact_score)
            )

            satellite_scores.append(
                impact_score
            )

        if satellite_scores:

            average_satellite_score = round(
                sum(satellite_scores)
                / len(satellite_scores),
                2
            )

        else:

            average_satellite_score = 50.0


        # ---------------------------------
        # 4. RISK / ALERT INTELLIGENCE
        # ---------------------------------

        high_risk_alerts = (
            db.query(Alert)
            .filter(
                Alert.project_id.in_(project_ids),
                Alert.is_resolved == False,
                Alert.severity == "HIGH"
            )
            .count()
        )

        medium_risk_alerts = (
            db.query(Alert)
            .filter(
                Alert.project_id.in_(project_ids),
                Alert.is_resolved == False,
                Alert.severity == "MEDIUM"
            )
            .count()
        )

        # Start with perfect risk score
        risk_score = 100.0

        # High-risk alerts have stronger penalty
        risk_score -= (
            high_risk_alerts * 15
        )

        risk_score -= (
            medium_risk_alerts * 7
        )

        risk_score = max(
            0,
            min(100, risk_score)
        )


        # ---------------------------------
        # 5. PROJECT DATA COVERAGE
        # ---------------------------------

        analyzed_projects = len(
            verification_scores
        )

        project_coverage_score = round(
            (
                analyzed_projects
                / total_projects
            ) * 100,
            2
        )


        # ---------------------------------
        # 6. FINAL HEALTH SCORE
        # ---------------------------------

        health_score = (

            average_verification_score
            * 0.35

            +

            average_satellite_score
            * 0.30

            +

            risk_score
            * 0.20

            +

            project_coverage_score
            * 0.15
        )

        health_score = round(
            max(0, min(100, health_score)),
            2
        )


        # ---------------------------------
        # 7. DETERMINE STATUS
        # ---------------------------------

        if health_score >= 80:

            status = "HEALTHY"

        elif health_score >= 50:

            status = "NEEDS_MONITORING"

        else:

            status = "CRITICAL"


        # ---------------------------------
        # 8. RETURN EXPLAINABLE RESULT
        # ---------------------------------

        return {

            "watershed_id": watershed.id,

            "health_score": health_score,

            "status": status,

            "breakdown": {

                "verification_score":
                    average_verification_score,

                "satellite_impact_score":
                    average_satellite_score,

                "risk_score":
                    risk_score,

                "project_coverage_score":
                    project_coverage_score
            },

            "summary": {

                "total_projects":
                    total_projects,

                "verified_projects":
                    verified_projects,

                "high_risk_projects":
                    high_risk_alerts,

                "medium_risk_projects":
                    medium_risk_alerts
            }
        }


watershed_health_service = (
    WatershedHealthService()
)