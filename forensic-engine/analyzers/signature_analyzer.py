
from pathlib import Path

SIGNATURES = [
    (b"\xff\xd8\xff", "JPEG Image", [".jpg", ".jpeg"]),
    (b"\x89PNG\r\n\x1a\n", "PNG Image", [".png"]),
    (b"GIF87a", "GIF Image", [".gif"]),
    (b"GIF89a", "GIF Image", [".gif"]),
    (b"%PDF-", "PDF Document", [".pdf"]),
    (b"MZ", "Windows Executable Candidate", [".exe", ".dll", ".sys", ".scr"]),
    (b"\x7fELF", "ELF Binary", [".elf", ".so", ""]),
    (b"PK\x03\x04", "ZIP Container", [".zip", ".docx", ".xlsx", ".pptx", ".jar", ".apk"]),
    (b"Rar!\x1a\x07", "RAR Archive", [".rar"]),
    (b"7z\xbc\xaf\x27\x1c", "7-Zip Archive", [".7z"]),
    (b"\x1f\x8b", "GZIP Archive", [".gz", ".tgz"]),
    (b"BM", "BMP Image", [".bmp"]),
    (b"SQLite format 3\x00", "SQLite Database", [".db", ".sqlite", ".sqlite3"])
]


def analyze_signature(file_path, original_name=None):
    file_name = original_name or Path(file_path).name
    extension = Path(file_name).suffix.lower()

    with open(file_path, "rb") as file:
        header = file.read(32)

    result = {
        "file_name": file_name,
        "extension": extension,
        "magic_bytes": header[:16].hex(" ").upper(),
        "detected_type": "Unknown",
        "signature_found": False,
        "extension_match": None,
        "suspicious": None
    }

    for signature, file_type, extensions in SIGNATURES:
        if header.startswith(signature):
            result["detected_type"] = file_type
            result["signature_found"] = True
            result["extension_match"] = extension in extensions
            result["suspicious"] = extension not in extensions
            break

    return result
