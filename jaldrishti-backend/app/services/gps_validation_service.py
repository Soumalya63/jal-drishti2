import math


class GPSValidationService:

    EARTH_RADIUS_M = 6371000

    @staticmethod
    def calculate_distance(
        lat1: float,
        lon1: float,
        lat2: float,
        lon2: float
    ) -> float:

        lat1_rad = math.radians(lat1)
        lon1_rad = math.radians(lon1)

        lat2_rad = math.radians(lat2)
        lon2_rad = math.radians(lon2)

        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)

        a = (
            math.sin(delta_lat / 2) ** 2
            +
            math.cos(lat1_rad)
            * math.cos(lat2_rad)
            * math.sin(delta_lon / 2) ** 2
        )

        c = 2 * math.atan2(
            math.sqrt(a),
            math.sqrt(1 - a)
        )

        return GPSValidationService.EARTH_RADIUS_M * c

    @staticmethod
    def validate(
        project_lat: float | None,
        project_lon: float | None,
        evidence_lat: float | None,
        evidence_lon: float | None,
        threshold_m: float = 500
    ) -> dict:

        if None in [
            project_lat,
            project_lon,
            evidence_lat,
            evidence_lon
        ]:
            return {
                "valid": None,
                "distance_m": None,
                "reason": "GPS coordinates unavailable"
            }

        distance = GPSValidationService.calculate_distance(
            project_lat,
            project_lon,
            evidence_lat,
            evidence_lon
        )

        is_valid = distance <= threshold_m

        return {
            "valid": is_valid,
            "distance_m": round(distance, 2),
            "reason": (
                "Location matches project"
                if is_valid
                else "Evidence location is too far from project"
            )
        }


gps_validation_service = GPSValidationService()