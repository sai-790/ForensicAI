
import re
import math
import pefile
import numpy as np

from pathlib import Path
from services.ml_features import FEATURE_NAMES


def calculate_entropy(counts):
    total = sum(counts)

    if total == 0:
        return 0.0

    return -sum(
        (count / total) * math.log2(count / total)
        for count in counts
        if count > 0
    )


def extract_live_features(file_path):

    path = Path(file_path)

    if not path.is_file():
        raise FileNotFoundError("File not found")

    if path.stat().st_size > 50 * 1024 * 1024:
        raise ValueError("File exceeds 50 MB limit")

    data = path.read_bytes()

    # Validate Windows PE format
    if len(data) < 64 or data[:2] != b"MZ":
        raise ValueError("Not a Windows PE executable")

    pe = pefile.PE(data=data, fast_load=True)

    try:
        pe.parse_data_directories(
            directories=[
                pefile.DIRECTORY_ENTRY[
                    "IMAGE_DIRECTORY_ENTRY_IMPORT"
                ],
                pefile.DIRECTORY_ENTRY[
                    "IMAGE_DIRECTORY_ENTRY_EXPORT"
                ],
                pefile.DIRECTORY_ENTRY[
                    "IMAGE_DIRECTORY_ENTRY_DEBUG"
                ],
                pefile.DIRECTORY_ENTRY[
                    "IMAGE_DIRECTORY_ENTRY_RESOURCE"
                ]
            ]
        )

        # Byte histogram
        byte_array = np.frombuffer(
            data, dtype=np.uint8
        )

        histogram = np.bincount(
            byte_array, minlength=256
        ).tolist()

        byte_entropy = calculate_entropy(histogram)

        unique_bytes = sum(
            1 for count in histogram if count > 0
        )

        # Printable ASCII strings
        strings = re.findall(
            rb"[\x20-\x7f]{5,}", data
        )

        num_strings = len(strings)

        printable_characters = sum(
            len(string) for string in strings
        )

        average_string_length = (
            printable_characters / num_strings
            if num_strings else 0.0
        )

        printable_data = b"".join(strings)

        printable_histogram = np.bincount(
            np.frombuffer(
                printable_data, dtype=np.uint8
            ),
            minlength=256
        ).tolist()

        string_entropy = calculate_entropy(
            printable_histogram
        )

        # String indicators
        path_count = len(re.findall(
            rb"c:\\", data, re.IGNORECASE
        ))

        url_count = len(re.findall(
            rb"https?://", data, re.IGNORECASE
        ))

        registry_count = len(re.findall(
            rb"HKEY_", data
        ))

        mz_count = len(re.findall(rb"MZ", data))

        # PE structure features
        import_count = sum(
            len(entry.imports)
            for entry in getattr(
                pe, "DIRECTORY_ENTRY_IMPORT", []
            )
        )

        export_directory = getattr(
            pe, "DIRECTORY_ENTRY_EXPORT", None
        )

        export_count = (
            len(export_directory.symbols)
            if export_directory else 0
        )

        has_debug = int(
            bool(getattr(
                pe, "DIRECTORY_ENTRY_DEBUG", []
            ))
        )

        has_resources = int(
            hasattr(pe, "DIRECTORY_ENTRY_RESOURCE")
        )

        features = [
            len(data),
            byte_entropy,
            unique_bytes,
            num_strings,
            average_string_length,
            printable_characters,
            string_entropy,
            path_count,
            url_count,
            registry_count,
            mz_count,
            import_count,
            export_count,
            has_debug,
            has_resources
        ]

        result = np.array(
            features, dtype=np.float32
        )

        if len(result) != len(FEATURE_NAMES):
            raise ValueError("Feature count mismatch")

        if not np.isfinite(result).all():
            raise ValueError("Invalid feature values")

        return result

    finally:
        pe.close()
