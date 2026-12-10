
import json
import time
import joblib
import numpy as np

from pathlib import Path
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data" / "processed"
MODEL_DIR = BASE_DIR / "models"

print("=" * 60)
print("ForensicAI - Independent Model Testing")
print("=" * 60)

artifact = joblib.load(
    MODEL_DIR / "malware_classifier.joblib"
)

model = artifact["model"]

X_test = np.load(DATA_DIR / "X_test.npy")
y_test = np.load(DATA_DIR / "y_test.npy")

print("\nAlgorithm:", artifact["algorithm"])
print("Dataset:", artifact["dataset"])
print("Testing samples:", len(X_test))
print("Total features:", X_test.shape[1])

print("\nTesting started...", flush=True)

start_time = time.time()

predictions = model.predict(X_test)
probabilities = model.predict_proba(X_test)[:, 1]

testing_time = time.time() - start_time

matrix = confusion_matrix(
    y_test, predictions, labels=[0, 1]
)

tn, fp, fn, tp = matrix.ravel()

metrics = {
    "accuracy": float(accuracy_score(y_test, predictions)),
    "precision": float(precision_score(y_test, predictions)),
    "recall": float(recall_score(y_test, predictions)),
    "f1_score": float(f1_score(y_test, predictions)),
    "roc_auc": float(roc_auc_score(y_test, probabilities)),
    "false_positive_rate": float(fp / (fp + tn)),
    "false_negative_rate": float(fn / (fn + tp)),
    "testing_samples": len(X_test),
    "testing_time_seconds": testing_time,
    "confusion_matrix": matrix.tolist()
}

print("\n" + "=" * 60)
print("INDEPENDENT TEST RESULTS")
print("=" * 60)

for key in [
    "accuracy",
    "precision",
    "recall",
    "f1_score",
    "roc_auc",
    "false_positive_rate",
    "false_negative_rate"
]:
    print(f"{key}: {metrics[key] * 100:.2f}%")

print("\nConfusion Matrix:")
print(matrix)

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    target_names=["Benign", "Malicious"]
))

print(f"\nTesting time: {testing_time:.2f} seconds")

with open(
    MODEL_DIR / "test_metrics.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(metrics, file, indent=4)

print("\nTest metrics saved successfully")

print("\n" + "=" * 60)
print("MODEL TESTING SUCCESSFUL")
print("=" * 60)
