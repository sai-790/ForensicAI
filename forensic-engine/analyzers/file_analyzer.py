
from pathlib import Path
from datetime import datetime, timezone

from utils.hash_utils import calculate_hashes
from analyzers.signature_analyzer import analyze_signature
from analyzers.entropy_analyzer import analyze_entropy


def analyze_file(file_path, original_name=None):
    path = Path(file_path)

    if not path.is_file():
        raise FileNotFoundError("Evidence file not found")

    stats = path.stat()
    file_name = original_name or path.name

    metadata = {
        "file_name": file_name,
        "extension": Path(file_name).suffix.lower(),
        "size_bytes": stats.st_size,
        "size_kb": round(stats.st_size / 1024, 2),
        "size_mb": round(stats.st_size / (1024 * 1024), 4),
        "created_time": datetime.fromtimestamp(
            stats.st_birthtime, timezone.utc
        ).isoformat(),
        "modified_time": datetime.fromtimestamp(
            stats.st_mtime, timezone.utc
        ).isoformat(),
        "analyzed_at": datetime.now(
            timezone.utc
        ).isoformat()
    }

    hashes = calculate_hashes(file_path)

    signature = analyze_signature(
        file_path, file_name
    )

    entropy = analyze_entropy(file_path)

    return {
        "success": True,
        "metadata": metadata,
        "hashes": hashes,
        "signature_analysis": signature,
        "entropy_analysis": entropy,
        "analysis_status": "Completed"
    }
