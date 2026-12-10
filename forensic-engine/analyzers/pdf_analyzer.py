
from pathlib import Path
from pypdf import PdfReader


def analyze_pdf(file_path):
    try:
        reader = PdfReader(file_path)

        result = {
            "success": True,
            "file_name": Path(file_path).name,
            "encrypted": reader.is_encrypted
        }

        if reader.is_encrypted:
            result["analysis_status"] = "Encrypted PDF"
            return result

        metadata = reader.metadata or {}
        root = reader.trailer["/Root"]

        names = root.get("/Names")

        if names is not None:
            names = names.get_object()
        else:
            names = {}

        result.update({
            "total_pages": len(reader.pages),
            "title": str(metadata.get(
                "/Title", "Not Available"
            )),
            "author": str(metadata.get(
                "/Author", "Not Available"
            )),
            "subject": str(metadata.get(
                "/Subject", "Not Available"
            )),
            "creator": str(metadata.get(
                "/Creator", "Not Available"
            )),
            "producer": str(metadata.get(
                "/Producer", "Not Available"
            )),
            "creation_date": str(metadata.get(
                "/CreationDate", "Not Available"
            )),
            "modification_date": str(metadata.get(
                "/ModDate", "Not Available"
            )),
            "javascript_detected": "/JavaScript" in names,
            "open_action_detected": "/OpenAction" in root,
            "additional_actions_detected": "/AA" in root,
            "embedded_files_detected": "/EmbeddedFiles" in names,
            "analysis_status": "Completed"
        })

        return result

    except Exception as error:
        return {
            "success": False,
            "error": str(error)
        }
