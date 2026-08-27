class RiskEngine:

    @staticmethod
    def calculate_risk(
        verification_score: float,
        gps_valid: bool | None = None
    ) -> dict:

        # GPS mismatch is automatically important
        if gps_valid is False:
            return {
                "risk_level": "HIGH",
                "priority": "HIGH",
                "requires_inspection": True,
                "reason": "GPS location mismatch detected"
            }

        if verification_score >= 80:
            return {
                "risk_level": "LOW",
                "priority": "LOW",
                "requires_inspection": False,
                "reason": "Strong multi-source evidence"
            }

        if verification_score >= 50:
            return {
                "risk_level": "MEDIUM",
                "priority": "MEDIUM",
                "requires_inspection": True,
                "reason": "Evidence requires additional review"
            }

        return {
            "risk_level": "HIGH",
            "priority": "HIGH",
            "requires_inspection": True,
            "reason": "Insufficient or inconsistent evidence"
        }


risk_engine = RiskEngine()