
import json
import sys
import numpy as np
from pathlib import Path
from collections import Counter

BASE_DIR = Path(__file__).resolve().parent.parent

sys.path.insert(0, str(BASE_DIR))

from services.ml_features import (
    extract_ember_features,
    FEATURE_NAMES
)

DATA_DIR = BASE_DIR / "data" / "ember2018"
OUTPUT_DIR = BASE_DIR / "data" / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

train_files = sorted(
    DATA_DIR.glob("train_features_*.jsonl")
)

test_files = [DATA_DIR / "test_features.jsonl"]


def prepare_data(files, name, expected_count):

    X = np.empty(
        (expected_count, len(FEATURE_NAMES)),
        dtype=np.float32
    )

    y = np.empty(expected_count, dtype=np.int8)

    count = 0
    skipped = 0

    for path in files:

        print(f"\nProcessing: {path.name}", flush=True)

        with path.open("r", encoding="utf-8") as file:

            for line in file:

                if not line.strip():
                    continue

                record = json.loads(line)
                label = record["label"]

                if label not in (0, 1):
                    skipped += 1
                    continue

                features = extract_ember_features(record)

                if not np.isfinite(features).all():
                    raise ValueError("Invalid numerical features")

                if count >= expected_count:
                    raise ValueError("Unexpected sample count")

                X[count] = features
                y[count] = label

                count += 1

                if count % 50000 == 0:
                    print(
                        f"Processed {count:,} samples",
                        flush=True
                    )

    if count != expected_count:
        raise ValueError(
            f"Expected {expected_count}, received {count}"
        )

    np.save(OUTPUT_DIR / f"X_{name}.npy", X)
    np.save(OUTPUT_DIR / f"y_{name}.npy", y)

    labels = Counter(y.tolist())

    print(f"\n{name.upper()} DATASET COMPLETED")
    print("Feature shape:", X.shape)
    print("Label shape:", y.shape)
    print("Benign:", labels[0])
    print("Malicious:", labels[1])
    print("Unlabeled skipped:", skipped)


print("=" * 60)
print("ForensicAI - ML Dataset Preparation")
print("=" * 60)

prepare_data(train_files, "train", 600000)
prepare_data(test_files, "test", 200000)

with (OUTPUT_DIR / "feature_names.json").open(
    "w", encoding="utf-8"
) as file:
    json.dump(FEATURE_NAMES, file, indent=4)

print("\n" + "=" * 60)
print("ALL DATASETS PREPARED SUCCESSFULLY")
print("Output directory:", OUTPUT_DIR)
print("=" * 60)
