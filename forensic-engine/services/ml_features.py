
import math
import numpy as np


FEATURE_NAMES = [
    "file_size",
    "byte_entropy",
    "unique_bytes",
    "num_strings",
    "average_string_length",
    "printable_characters",
    "string_entropy",
    "path_count",
    "url_count",
    "registry_count",
    "mz_count",
    "import_count",
    "export_count",
    "has_debug",
    "has_resources"
]


def calculate_entropy(histogram):
    total = sum(histogram)

    if total == 0:
        return 0.0

    return -sum(
        (count / total) * math.log2(count / total)
        for count in histogram
        if count > 0
    )


def extract_ember_features(record):
    general = record["general"]
    strings = record["strings"]
    histogram = record["histogram"]

    if len(histogram) != 256:
        raise ValueError("Invalid byte histogram")

    features = [
        general["size"],
        calculate_entropy(histogram),
        sum(1 for count in histogram if count > 0),
        strings["numstrings"],
        strings["avlength"],
        strings["printables"],
        strings["entropy"],
        strings["paths"],
        strings["urls"],
        strings["registry"],
        strings["MZ"],
        general["imports"],
        general["exports"],
        general["has_debug"],
        general["has_resources"]
    ]

    return np.array(features, dtype=np.float32)
