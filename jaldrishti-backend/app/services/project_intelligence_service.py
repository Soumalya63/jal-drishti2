from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.field_evidence import FieldEvidence
from app.models.project import Project
from app.models.satellite_analysis import SatelliteAnalysis
from app.models.verification import Verification


class ProjectIntelligenceService:

    def get_project_intelligence(
        self,
        db: Session,
        project: Project
    ) -> dict:

        # =================================
        # 1. GET LATEST FIELD EVIDENCE
        # =================================

        latest_evidence = (
            db.query(FieldEvidence)
            .filter(
                FieldEvidence.project_id == project.id
            )
            .order_by(
                FieldEvidence.created_at.desc()
            )
            .first()
        )


        # =================================
        # 2. GET LATEST SATELLITE ANALYSIS
        # =================================

        latest_satellite = (
            db.query(SatelliteAnalysis)
            .filter(
                SatelliteAnalysis.project_id == project.id
            )
            .order_by(
                SatelliteAnalysis.created_at.desc()
            )
            .first()
        )


        # =================================
        # 3. GET LATEST VERIFICATION
        # =================================

        latest_verification = (
            db.query(Verification)
            .filter(
                Verification.project_id == project.id
            )
            .order_by(
                Verification.created_at.desc()
            )
            .first()
        )


        # =================================
        # 4. GET PROJECT ALERTS
        # =================================

        project_alerts = (
            db.query(Alert)
            .filter(
                Alert.project_id == project.id
            )
            .order_by(
                Alert.created_at.desc()
            )
            .all()
        )


        # =================================
        # 5. FORMAT FIELD EVIDENCE
        # =================================

        evidence_data = None

        if latest_evidence:

            evidence_data = {
                "evidence_id": latest_evidence.id,

                "original_filename":
                    latest_evidence.original_filename,

                "latitude":
                    latest_evidence.latitude,

                "longitude":
                    latest_evidence.longitude,

                "description":
                    latest_evidence.description,

                "gps_valid":
                    latest_evidence.gps_valid,

                "distance_from_project_m":
                    latest_evidence
                    .distance_from_project_m,

                "detected_intervention":
                    latest_evidence
                    .detected_intervention,

                "ai_confidence":
                    latest_evidence.ai_confidence,

                "ai_analysis_status":
                    latest_evidence
                    .ai_analysis_status,

                "captured_at":
                    latest_evidence.captured_at,

                "created_at":
                    latest_evidence.created_at
            }


        # =================================
        # 6. FORMAT SATELLITE ANALYSIS
        # =================================

        satellite_data = None

        if latest_satellite:

            satellite_data = {
                "analysis_id":
                    latest_satellite.id,

                "before_date":
                    latest_satellite.before_date,

                "after_date":
                    latest_satellite.after_date,

                "ndvi_before":
                    latest_satellite.ndvi_before,

                "ndvi_after":
                    latest_satellite.ndvi_after,

                "ndvi_change":
                    latest_satellite.ndvi_change,

                "water_before":
                    latest_satellite.water_before,

                "water_after":
                    latest_satellite.water_after,

                "water_change_percent":
                    latest_satellite
                    .water_change_percent,

                "vegetation_change_percent":
                    latest_satellite
                    .vegetation_change_percent,

                "change_classification":
                    latest_satellite
                    .change_classification
            }


        # =================================
        # 7. FORMAT VERIFICATION
        # =================================

        verification_data = None

        if latest_verification:

            verification_data = {
                "verification_id":
                    latest_verification.id,

                "verification_score":
                    latest_verification
                    .verification_score,

                "status":
                    latest_verification.status,

                "ai_score":
                    latest_verification.ai_score,

                "gps_score":
                    latest_verification.gps_score,

                "satellite_score":
                    latest_verification
                    .satellite_score,

                "metadata_score":
                    latest_verification
                    .metadata_score,

                "created_at":
                    latest_verification.created_at
            }


        # =================================
        # 8. FORMAT ALERTS
        # =================================

        alerts_data = []

        for alert in project_alerts:

            alerts_data.append(
                {
                    "alert_id": alert.id,

                    "alert_type":
                        alert.alert_type,

                    "severity":
                        alert.severity,

                    "title":
                        alert.title,

                    "message":
                        alert.message,

                    "is_resolved":
                        alert.is_resolved,

                    "created_at":
                        alert.created_at
                }
            )


        # =================================
        # 9. GENERATE SIMPLE AI SUMMARY
        # =================================

        intelligence_summary = (
            self._generate_summary(
                project=project,
                evidence=latest_evidence,
                satellite=latest_satellite,
                verification=latest_verification,
                alerts=project_alerts
            )
        )


        # =================================
        # 10. FINAL RESPONSE
        # =================================

        return {

            "project_id":
                project.id,

            "project_code":
                project.project_code,

            "name":
                project.name,

            "intervention_type":
                project.intervention_type,

            "description":
                project.description,

            "watershed_id":
                project.watershed_id,

            "latitude":
                project.latitude,

            "longitude":
                project.longitude,

            "project_status":
                project.status,

            "verification_status":
                project.verification_status,

            "evidence_score":
                project.evidence_score,

            "risk_level":
                project.risk_level,

            "latest_evidence":
                evidence_data,

            "latest_satellite_analysis":
                satellite_data,

            "latest_verification":
                verification_data,

            "alerts":
                alerts_data,

            "intelligence_summary":
                intelligence_summary
        }


    # =================================
    # AI-STYLE EXPLAINABLE SUMMARY
    # =================================

    def _generate_summary(
        self,
        project: Project,
        evidence: FieldEvidence | None,
        satellite: SatelliteAnalysis | None,
        verification: Verification | None,
        alerts: list[Alert]
    ) -> str:

        observations = []


        # Evidence observation

        if evidence:

            if evidence.detected_intervention:

                observations.append(
                    f"Field evidence detected "
                    f"{evidence.detected_intervention}"
                )

            if evidence.gps_valid is True:

                observations.append(
                    "GPS location matches the "
                    "project area"
                )

            elif evidence.gps_valid is False:

                observations.append(
                    "GPS location mismatch was detected"
                )

        else:

            observations.append(
                "No field evidence is currently available"
            )


        # Satellite observation

        if satellite:

            if (
                satellite.ndvi_change is not None
            ):

                if satellite.ndvi_change > 0:

                    observations.append(
                        f"Vegetation indicators improved "
                        f"by NDVI change of "
                        f"{satellite.ndvi_change:.2f}"
                    )

                elif satellite.ndvi_change < 0:

                    observations.append(
                        f"Vegetation indicators declined "
                        f"by NDVI change of "
                        f"{satellite.ndvi_change:.2f}"
                    )


            if (
                satellite.water_change_percent
                is not None
            ):

                observations.append(
                    f"Water area changed by "
                    f"{satellite.water_change_percent:.1f}%"
                )


        else:

            observations.append(
                "Satellite impact analysis is not yet available"
            )


        # Verification observation

        if verification:

            observations.append(
                f"Latest verification score is "
                f"{verification.verification_score:.1f}/100 "
                f"with status {verification.status}"
            )

        else:

            observations.append(
                "Project verification is pending"
            )


        # Alert observation

        unresolved_alerts = [
            alert
            for alert in alerts
            if not alert.is_resolved
        ]

        if unresolved_alerts:

            observations.append(
                f"{len(unresolved_alerts)} unresolved "
                f"alert(s) require attention"
            )


        # Risk observation

        observations.append(
            f"Current project risk level is "
            f"{project.risk_level}"
        )


        return ". ".join(observations) + "."


project_intelligence_service = (
    ProjectIntelligenceService()
)