
import joblib
import numpy as np

from pathlib import Path
from functools import lru_cache
from services.live_features import extract_live_features
from services.ml_features import FEATURE_NAMES

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR / "models" / "malware_classifier.joblib"
)


@lru_cache(maxsize=1)
def load_model():

    if not MODEL_PATH.is_file():
        raise FileNotFoundError("ML model not found")

    artifact = joblib.load(MODEL_PATH)

    if artifact["feature_names"] != FEATURE_NAMES:
        raise ValueError("Model feature mismatch")

    return artifact


def predict_malware(file_path):

    try:
        artifact = load_model()
        model = artifact["model"]

        features = extract_live_features(file_path)

        input_data = features.reshape(1, -1)

        prediction = int(
            model.predict(input_data)[0]
        )

        probabilities = model.predict_proba(
            input_data
        )[0]

        scores = dict(
            zip(model.classes_, probabilities)
        )

        benign_score = float(scores[0])
        malicious_score = float(scores[1])

        classification = (
            "Malicious" if prediction == 1
            else "Benign"
        )

        return {
            "success": True,
            "file_name": Path(file_path).name,
            "algorithm": artifact["algorithm"],
            "dataset": artifact["dataset"],
            "prediction": classification,
            "prediction_label": prediction,
            "benign_score": round(
                benign_score * 100, 2
            ),
            "malicious_score": round(
                malicious_score * 100, 2
            ),
            "feature_count": len(features),
            "features": {
                name: float(value)
                for name, value in zip(
                    FEATURE_NAMES, features
                )
            },
            "malware_confirmed": False,
            "experimental": True,
            "analysis_type": "Static ML Analysis",
            "warning": (
                "Experimental prediction. "
                "Live feature compatibility is not "
                "fully validated. This result does "
                "not establish file safety."
            )
        }

    except Exception as error:

        return {
            "success": False,
            "prediction": "Unavailable",
            "error": str(error)
        }
