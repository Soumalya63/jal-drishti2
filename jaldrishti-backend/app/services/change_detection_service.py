class ChangeDetectionService:

    @staticmethod
    def calculate_percent_change(
        before: float | None,
        after: float | None
    ) -> float | None:

        if before is None or after is None:
            return None

        if before == 0:
            return None

        return round(
            ((after - before) / abs(before)) * 100,
            2
        )

    @staticmethod
    def classify_change(
        ndvi_change: float | None,
        water_change_percent: float | None
    ) -> str:

        positive_signals = 0
        negative_signals = 0

        if ndvi_change is not None:

            if ndvi_change >= 0.05:
                positive_signals += 1

            elif ndvi_change <= -0.05:
                negative_signals += 1

        if water_change_percent is not None:

            if water_change_percent >= 5:
                positive_signals += 1

            elif water_change_percent <= -5:
                negative_signals += 1

        if positive_signals >= 2:
            return "SIGNIFICANT_POSITIVE_CHANGE"

        if positive_signals == 1:
            return "POSITIVE_CHANGE"

        if negative_signals >= 2:
            return "SIGNIFICANT_NEGATIVE_CHANGE"

        if negative_signals == 1:
            return "NEGATIVE_CHANGE"

        return "STABLE"


change_detection_service = ChangeDetectionService()