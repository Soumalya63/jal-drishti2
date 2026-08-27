from sqlalchemy.orm import Session

from app.engines.evidence_fusion_engine import (
    evidence_fusion_engine
)

from app.models.field_evidence import FieldEvidence
from app.models.project import Project
from app.models.verification import Verification
from app.models.satellite_analysis import SatelliteAnalysis

from app.services.risk_engine import risk_engine
from app.services.alert_service import alert_service


class VerificationService:

    def verify_project(
        self,
        db: Session,
        project: Project,
        ndvi_change: float | None = None,
        water_change_percent: float | None = None
    ) -> Verification:

        # ---------------------------------
        # 1. GET LATEST FIELD EVIDENCE
        # ---------------------------------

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

        evidence_exists = latest_evidence is not None

        if latest_evidence:

            ai_confidence = (
                latest_evidence.ai_confidence
            )

            gps_valid = (
                latest_evidence.gps_valid
            )

            distance_m = (
                latest_evidence.distance_from_project_m
            )

        else:

            ai_confidence = None
            gps_valid = None
            distance_m = None


        # ---------------------------------
        # 2. GET LATEST SATELLITE ANALYSIS
        # ---------------------------------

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

        # Automatically use satellite data
        # if values were not manually provided

        if latest_satellite:

            if ndvi_change is None:

                ndvi_change = (
                    latest_satellite.ndvi_change
                )

            if water_change_percent is None:

                water_change_percent = (
                    latest_satellite.water_change_percent
                )


        # ---------------------------------
        # 3. EVIDENCE FUSION
        # ---------------------------------

        result = (
            evidence_fusion_engine.calculate_verification(
                ai_confidence=ai_confidence,
                gps_valid=gps_valid,
                distance_m=distance_m,
                project_status=project.status,
                evidence_exists=evidence_exists,
                ndvi_change=ndvi_change,
                water_change_percent=water_change_percent
            )
        )

        scores = result["component_scores"]


        # ---------------------------------
        # 4. CREATE VERIFICATION RECORD
        # ---------------------------------

        verification = Verification(

            project_id=project.id,

            verification_score=(
                result["verification_score"]
            ),

            status=result["status"],

            ai_score=scores["ai_score"],

            gps_score=scores["gps_score"],

            satellite_score=(
                scores["satellite_score"]
            ),

            metadata_score=(
                scores["metadata_score"]
            ),

            analysis_details=result
        )

        db.add(verification)

        db.commit()

        db.refresh(verification)


        # ---------------------------------
        # 5. CALCULATE PROJECT RISK
        # ---------------------------------

        risk_result = (
            risk_engine.calculate_risk(
                verification_score=(
                    verification.verification_score
                ),
                gps_valid=gps_valid
            )
        )


        # ---------------------------------
        # 6. CREATE AUTOMATIC ALERT
        # ---------------------------------

        alert_service.create_risk_alert(
            db=db,
            project=project,
            risk_result=risk_result,
            verification_score=(
                verification.verification_score
            )
        )


        # ---------------------------------
        # 7. RETURN RESULT
        # ---------------------------------

        return verification


verification_service = VerificationService()