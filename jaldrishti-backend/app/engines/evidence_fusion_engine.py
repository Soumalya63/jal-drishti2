from app.engines.scoring_engine import scoring_engine


class EvidenceFusionEngine:

    WEIGHTS = {
        "ai": 0.30,
        "gps": 0.25,
        "satellite": 0.30,
        "metadata": 0.15
    }

    def calculate_verification(
        self,
        ai_confidence: float | None,
        gps_valid: bool | None,
        distance_m: float | None,
        project_status: str | None,
        evidence_exists: bool,
        ndvi_change: float | None = None,
        water_change_percent: float | None = None
    ) -> dict:

        ai_score = scoring_engine.calculate_ai_score(
            ai_confidence
        )

        gps_score = scoring_engine.calculate_gps_score(
            gps_valid,
            distance_m
        )

        satellite_score = (
            scoring_engine.calculate_satellite_score(
                ndvi_change,
                water_change_percent
            )
        )

        metadata_score = (
            scoring_engine.calculate_metadata_score(
                project_status,
                evidence_exists
            )
        )

        final_score = (
            ai_score * self.WEIGHTS["ai"]
            +
            gps_score * self.WEIGHTS["gps"]
            +
            satellite_score * self.WEIGHTS["satellite"]
            +
            metadata_score * self.WEIGHTS["metadata"]
        )

        final_score = round(final_score, 2)

        status = self.determine_status(
            final_score
        )

        return {
            "verification_score": final_score,

            "status": status,

            "component_scores": {
                "ai_score": ai_score,
                "gps_score": gps_score,
                "satellite_score": satellite_score,
                "metadata_score": metadata_score
            },

            "weights": self.WEIGHTS
        }

    @staticmethod
    def determine_status(
        score: float
    ) -> str:

        if score >= 80:
            return "VERIFIED"

        if score >= 50:
            return "NEEDS_REVIEW"

        return "FIELD_INSPECTION_REQUIRED"


evidence_fusion_engine = EvidenceFusionEngine()