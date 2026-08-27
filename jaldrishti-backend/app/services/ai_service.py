import random


class AIService:

    def analyze_image(
        self,
        image_path: str,
        expected_intervention: str | None = None
    ) -> dict:

        """
        Temporary prototype AI analysis.

        Later replace this method with a trained
        computer vision model.
        """

        if expected_intervention:
            detected = expected_intervention
        else:
            detected = random.choice([
                "CHECK_DAM",
                "FARM_POND",
                "PLANTATION",
                "TRENCH",
                "WATER_BODY"
            ])

        confidence = round(
            random.uniform(0.82, 0.97),
            2
        )

        return {
            "detected_intervention": detected,
            "confidence": confidence,
            "status": "COMPLETED"
        }


ai_service = AIService()