
import math
from collections import Counter


def analyze_entropy(file_path):
    frequencies = Counter()
    total_bytes = 0

    with open(file_path, "rb") as file:
        while chunk := file.read(65536):
            frequencies.update(chunk)
            total_bytes += len(chunk)

    entropy = 0.0

    if total_bytes > 0:
        for count in frequencies.values():
            probability = count / total_bytes
            entropy -= probability * math.log2(probability)

    if total_bytes == 0:
        level = "Empty File"
        description = "No data available for analysis"

    elif entropy < 3:
        level = "Low"
        description = "Low byte randomness"

    elif entropy < 6:
        level = "Moderate"
        description = "Moderate byte randomness"

    else:
        level = "High"
        description = (
            "May contain compressed, encrypted "
            "or packed data"
        )

    return {
        "entropy": round(entropy, 4),
        "entropy_level": level,
        "file_size": total_bytes,
        "unique_bytes": len(frequencies),
        "high_entropy": entropy >= 6,
        "description": description
    }
