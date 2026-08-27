from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.project import Project
from app.models.verification import Verification
from app.models.watershed import Watershed

from app.services.watershed_health_service import (
    watershed_health_service
)


class DashboardService:

    def get_overview(
        self,
        db: Session
    ) -> dict:

        # ---------------------------------
        # 1. BASIC COUNTS
        # ---------------------------------

        total_watersheds = (
            db.query(Watershed)
            .count()
        )

        total_projects = (
            db.query(Project)
            .count()
        )


        # ---------------------------------
        # 2. VERIFIED PROJECTS
        # ---------------------------------

        verified_projects = (
            db.query(Verification)
            .filter(
                Verification.status == "VERIFIED"
            )
            .count()
        )


        # ---------------------------------
        # 3. ACTIVE / UNRESOLVED ALERTS
        # ---------------------------------

        active_alerts = (
            db.query(Alert)
            .filter(
                Alert.is_resolved == False
            )
            .count()
        )

        critical_alerts = (
            db.query(Alert)
            .filter(
                Alert.is_resolved == False,
                Alert.severity == "HIGH"
            )
            .count()
        )


        # ---------------------------------
        # 4. PRIORITY PROJECTS
        # Get projects with latest
        # low verification scores
        # ---------------------------------

        all_projects = (
            db.query(Project)
            .all()
        )

        priority_projects = []

        for project in all_projects:

            latest_verification = (
                db.query(Verification)
                .filter(
                    Verification.project_id
                    == project.id
                )
                .order_by(
                    Verification.created_at.desc()
                )
                .first()
            )

            if not latest_verification:
                continue

            if (
                latest_verification.verification_score
                < 70
            ):

                priority_projects.append(
    {
        "project_id": project.id,
        "project_name": project.name,
        "project_type": project.intervention_type,
        "verification_score": (
            latest_verification
            .verification_score
        ),
        "verification_status": (
            latest_verification
            .status
        )
    }
)

        # Lowest score = highest priority
        priority_projects.sort(
            key=lambda item: (
                item["verification_score"]
            )
        )

        priority_projects = (
            priority_projects[:10]
        )


        # ---------------------------------
        # 5. RECENT ALERTS
        # ---------------------------------

        recent_alerts_query = (
            db.query(Alert)
            .filter(
                Alert.is_resolved == False
            )
            .order_by(
                Alert.created_at.desc()
            )
            .limit(10)
            .all()
        )

        recent_alerts = []

        for alert in recent_alerts_query:

            recent_alerts.append(
                {
                    "alert_id": alert.id,
                    "project_id": alert.project_id,
                    "title": alert.title,
                    "message": alert.message,
                    "severity": alert.severity,
                    "created_at": alert.created_at
                }
            )


        # ---------------------------------
        # 6. WATERSHED HEALTH SUMMARY
        # ---------------------------------

        all_watersheds = (
            db.query(Watershed)
            .all()
        )

        watershed_health = []

        healthy_count = 0
        monitoring_count = 0
        critical_count = 0

        for watershed in all_watersheds:

            health_result = (
                watershed_health_service
                .calculate_health(
                    db=db,
                    watershed=watershed
                )
            )

            health_status = (
                health_result["status"]
            )

            if health_status == "HEALTHY":
                healthy_count += 1

            elif health_status == "NEEDS_MONITORING":
                monitoring_count += 1

            elif health_status == "CRITICAL":
                critical_count += 1

            watershed_health.append(
                {
                    "watershed_id": watershed.id,
                    "watershed_name": watershed.name,
                    "health_score": (
                        health_result["health_score"]
                    ),
                    "status": health_status
                }
            )


        # ---------------------------------
        # 7. MAP-READY PROJECT DATA
        # ---------------------------------

        map_projects = []

        for project in all_projects:

            map_projects.append(
                {
                    "project_id": project.id,
                    "project_name": project.name,
                    "project_type": project.intervention_type,
                    "status": project.status,
                    "verification_status": project.verification_status,
                    "risk_level": project.risk_level,
                    "latitude": project.latitude,
                    "longitude": project.longitude,
                    "watershed_id": project.watershed_id
                }
            )


        # ---------------------------------
        # 8. FINAL FRONTEND RESPONSE
        # ---------------------------------

        return {

            "kpis": {

                "total_watersheds":
                    total_watersheds,

                "total_projects":
                    total_projects,

                "verified_projects":
                    verified_projects,

                "projects_needing_attention":
                    len(priority_projects),

                "active_alerts":
                    active_alerts,

                "critical_alerts":
                    critical_alerts
            },

            "priority_projects":
                priority_projects,

            "recent_alerts":
                recent_alerts,

            "watershed_health_summary": {

                "healthy":
                    healthy_count,

                "needs_monitoring":
                    monitoring_count,

                "critical":
                    critical_count,

                "watersheds":
                    watershed_health
            },

            "map_projects":
                map_projects
        }


dashboard_service = DashboardService()