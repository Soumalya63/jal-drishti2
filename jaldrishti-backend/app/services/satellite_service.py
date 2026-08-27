from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.satellite_analysis import SatelliteAnalysis

from app.schemas.satellite import (
    SatelliteAnalysisCreate
)

from app.services.ndvi_service import (
    ndvi_service
)

from app.services.change_detection_service import (
    change_detection_service
)


class SatelliteService:

    def analyze_project(
        self,
        db: Session,
        project: Project,
        data: SatelliteAnalysisCreate
    ) -> SatelliteAnalysis:

        ndvi_change = (
            ndvi_service.calculate_change(
                data.ndvi_before,
                data.ndvi_after
            )
        )

        vegetation_change_percent = (
            ndvi_service.calculate_percent_change(
                data.ndvi_before,
                data.ndvi_after
            )
        )

        water_change_percent = (
            change_detection_service
            .calculate_percent_change(
                data.water_before,
                data.water_after
            )
        )

        change_classification = (
            change_detection_service
            .classify_change(
                ndvi_change,
                water_change_percent
            )
        )

        analysis_details = {
            "summary": {
                "ndvi_change": ndvi_change,
                "vegetation_change_percent": (
                    vegetation_change_percent
                ),
                "water_change_percent": (
                    water_change_percent
                ),
                "classification": (
                    change_classification
                )
            }
        }

        analysis = SatelliteAnalysis(

            project_id=project.id,

            before_date=data.before_date,
            after_date=data.after_date,

            ndvi_before=data.ndvi_before,
            ndvi_after=data.ndvi_after,
            ndvi_change=ndvi_change,

            water_before=data.water_before,
            water_after=data.water_after,

            water_change_percent=(
                water_change_percent
            ),

            vegetation_change_percent=(
                vegetation_change_percent
            ),

            change_classification=(
                change_classification
            ),

            analysis_details=analysis_details
        )

        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        return analysis


satellite_service = SatelliteService()