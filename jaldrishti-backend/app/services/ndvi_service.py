class NDVIService:

    @staticmethod
    def calculate_change(
        ndvi_before: float | None,
        ndvi_after: float | None
    ) -> float | None:

        if (
            ndvi_before is None
            or ndvi_after is None
        ):
            return None

        return round(
            ndvi_after - ndvi_before,
            4
        )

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


ndvi_service = NDVIService()