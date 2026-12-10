
import hashlib


def calculate_hashes(file_path):
    md5 = hashlib.md5(usedforsecurity=False)
    sha1 = hashlib.sha1(usedforsecurity=False)
    sha256 = hashlib.sha256()

    with open(file_path, "rb") as file:
        while chunk := file.read(65536):
            md5.update(chunk)
            sha1.update(chunk)
            sha256.update(chunk)

    return {
        "md5": md5.hexdigest(),
        "sha1": sha1.hexdigest(),
        "sha256": sha256.hexdigest()
    }


def verify_integrity(file_path, original_hash):
    current_hash = calculate_hashes(file_path)["sha256"]

    return {
        "original_hash": original_hash,
        "current_hash": current_hash,
        "integrity_verified": (
            current_hash.lower() == original_hash.lower()
        )
    }
