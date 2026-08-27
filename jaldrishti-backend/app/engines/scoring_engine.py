class ScoringEngine:
    """
    Converts evidence signals into normalized scores.
    All final scores are on a 0-100 scale.
    """

    @staticmethod
    def calculate_ai_score(
        confidence: float | None
    ) -> float:

        if confidence is None:
            return 0.0

        return round(
            min(max(confidence * 100, 0), 100),
            2
        )

    @staticmethod
    def calculate_gps_score(
        gps_valid: bool | None,
        distance_m: float | None
    ) -> float:

        if gps_valid is True:

            # Stronger score when evidence is closer
            if distance_m is None:
                return 80.0

            if distance_m <= 50:
                return 100.0

            if distance_m <= 100:
                return 95.0

            if distance_m <= 250:
                return 85.0

            return 75.0

        if gps_valid is False:
            return 0.0

        # GPS unavailable
        return 40.0

    @staticmethod
    def calculate_satellite_score(
        ndvi_change: float | None = None,
        water_change_percent: float | None = None
    ) -> float:

        score = 50.0

        if ndvi_change is not None:

            if ndvi_change >= 0.20:
                score += 25
            elif ndvi_change >= 0.10:
                score += 18
            elif ndvi_change > 0:
                score += 10
            elif ndvi_change < -0.10:
                score -= 20

        if water_change_percent is not None:

            if water_change_percent >= 20:
                score += 25
            elif water_change_percent >= 10:
                score += 15
            elif water_change_percent > 0:
                score += 8
            elif water_change_percent < -10:
                score -= 15

        return round(
            min(max(score, 0), 100),
            2
        )

    @staticmethod
    def calculate_metadata_score(
        project_status: str | None,
        evidence_exists: bool
    ) -> float:

        if not evidence_exists:
            return 0.0

        if project_status == "COMPLETED":
            return 100.0

        if project_status == "IN_PROGRESS":
            return 70.0

        if project_status == "PLANNED":
            return 30.0

        return 50.0


scoring_engine = ScoringEngine()