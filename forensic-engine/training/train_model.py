
import json
import time
import joblib
import numpy as np

from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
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

MODEL_DIR.mkdir(parents=True, exist_ok=True)

print("=" * 60)
print("ForensicAI - Random Forest Model Training")
print("=" * 60)

# Load datasets
X_train = np.load(DATA_DIR / "X_train.npy")
y_train = np.load(DATA_DIR / "y_train.npy")

with open(DATA_DIR / "feature_names.json") as file:
    feature_names = json.load(file)

print("\nTraining dataset:", X_train.shape)

# Reserve validation data from training dataset
X_fit, X_val, y_fit, y_val = train_test_split(
    X_train,
    y_train,
    test_size=0.1,
    random_state=42,
    stratify=y_train
)

print("Model training samples:", len(X_fit))
print("Validation samples:", len(X_val))

# Create Random Forest model
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=20,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=4,
    verbose=1
)

print("\nTraining started...", flush=True)

start_time = time.time()

model.fit(X_fit, y_fit)

training_time = time.time() - start_time

print("\nMODEL TRAINING COMPLETED")
print(f"Training time: {training_time:.2f} seconds")

# Validate model
print("\nEvaluating validation dataset...")

predictions = model.predict(X_val)
probabilities = model.predict_proba(X_val)[:, 1]

metrics = {
    "accuracy": float(
        accuracy_score(y_val, predictions)
    ),
    "precision": float(
        precision_score(y_val, predictions)
    ),
    "recall": float(
        recall_score(y_val, predictions)
    ),
    "f1_score": float(
        f1_score(y_val, predictions)
    ),
    "roc_auc": float(
        roc_auc_score(y_val, probabilities)
    ),
    "training_time_seconds": training_time,
    "training_samples": len(X_fit),
    "validation_samples": len(X_val)
}

print("\n" + "=" * 60)
print("VALIDATION RESULTS")
print("=" * 60)

for key in [
    "accuracy",
    "precision",
    "recall",
    "f1_score",
    "roc_auc"
]:
    print(f"{key}: {metrics[key] * 100:.2f}%")

print("\nConfusion Matrix:")
print(confusion_matrix(y_val, predictions))

print("\nClassification Report:")
print(classification_report(
    y_val,
    predictions,
    target_names=["Benign", "Malicious"]
))

print("\nFeature Importance:")

importance = sorted(
    zip(feature_names, model.feature_importances_),
    key=lambda item: item[1],
    reverse=True
)

for name, score in importance:
    print(f"{name}: {score:.4f}")

# Save trained model
model_path = MODEL_DIR / "malware_classifier.joblib"

joblib.dump(
    {
        "model": model,
        "feature_names": feature_names,
        "algorithm": "Random Forest",
        "dataset": "EMBER 2018",
        "feature_count": len(feature_names)
    },
    model_path,
    compress=3
)

# Save validation metrics
with open(
    MODEL_DIR / "validation_metrics.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(metrics, file, indent=4)

print("\nModel saved:", model_path)
print("Validation metrics saved successfully")

print("\n" + "=" * 60)
print("MODEL TRAINING SUCCESSFUL")
print("=" * 60)
