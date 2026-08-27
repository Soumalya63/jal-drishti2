from datetime import datetime
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.models.field_evidence import FieldEvidence
from app.models.project import Project

from app.services.gps_validation_service import (
    gps_validation_service
)

from app.services.ai_service import ai_service


class EvidenceService:

    UPLOAD_DIR = Path("uploads/evidence")

    ALLOWED_EXTENSIONS = {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    }

    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

    def __init__(self):

        self.UPLOAD_DIR.mkdir(
            parents=True,
            exist_ok=True
        )

    # ========================================================
    # CREATE EVIDENCE
    # ========================================================

    def create_evidence(
        self,
        db: Session,
        project: Project,
        file: UploadFile,
        latitude: float | None = None,
        longitude: float | None = None,
        description: str | None = None,
        captured_at: datetime | None = None
    ) -> FieldEvidence:

        # ----------------------------------------------------
        # 1. Validate filename
        # ----------------------------------------------------

        original_filename = (
            file.filename
            or "uploaded_image"
        )

        extension = (
            Path(original_filename)
            .suffix
            .lower()
        )

        if extension not in self.ALLOWED_EXTENSIONS:

            raise ValueError(
                "Unsupported image format"
            )

        # ----------------------------------------------------
        # 2. Read image
        # ----------------------------------------------------

        file_content = file.file.read()

        if not file_content:

            raise ValueError(
                "Uploaded file is empty"
            )

        # ----------------------------------------------------
        # 3. Check file size
        # ----------------------------------------------------

        if len(file_content) > self.MAX_FILE_SIZE:

            raise ValueError(
                "Image size must be less than 10 MB"
            )

        # ----------------------------------------------------
        # 4. Generate safe filename
        # ----------------------------------------------------

        unique_filename = (
            f"{uuid4().hex}{extension}"
        )

        file_path = (
            self.UPLOAD_DIR /
            unique_filename
        )

        # ----------------------------------------------------
        # 5. Save image
        # ----------------------------------------------------

        with open(
            file_path,
            "wb"
        ) as output_file:

            output_file.write(
                file_content
            )

        # ----------------------------------------------------
        # 6. GPS validation
        # ----------------------------------------------------

        gps_valid = None

        distance_from_project_m = None

        if (
            latitude is not None
            and longitude is not None
            and project.latitude is not None
            and project.longitude is not None
        ):

            gps_result = (
                gps_validation_service.validate(
                    project_lat=project.latitude,
                    project_lon=project.longitude,
                    evidence_lat=latitude,
                    evidence_lon=longitude
                )
            )

            gps_valid = gps_result["valid"]

            distance_from_project_m = (
                gps_result["distance_m"]
            )

        # ----------------------------------------------------
        # 7. AI analysis
        # ----------------------------------------------------

        ai_result = (
            ai_service.analyze_image(
                image_path=str(file_path),
                expected_intervention=(
                    project.intervention_type
                )
            )
        )

        # ----------------------------------------------------
        # 8. Create database record
        # ----------------------------------------------------

        evidence = FieldEvidence(

            project_id=project.id,

            image_path=str(
                file_path
            ),

            original_filename=(
                original_filename
            ),

            latitude=latitude,

            longitude=longitude,

            description=description,

            captured_at=captured_at,

            gps_valid=gps_valid,

            distance_from_project_m=(
                distance_from_project_m
            ),

            detected_intervention=(
                ai_result.get(
                    "detected_intervention"
                )
            ),

            ai_confidence=(
                ai_result.get(
                    "confidence"
                )
            ),

            ai_analysis_status=(
                ai_result.get(
                    "status",
                    "COMPLETED"
                )
            )
        )

        db.add(evidence)

        db.commit()

        db.refresh(evidence)

        return evidence


# ============================================================
# SINGLE SERVICE INSTANCE
# ============================================================

evidence_service = EvidenceService()