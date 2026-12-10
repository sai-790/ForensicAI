
from datetime import datetime, timezone

from analyzers.file_analyzer import analyze_file
from analyzers.image_analyzer import analyze_image
from analyzers.pdf_analyzer import analyze_pdf

from services.risk_service import calculate_risk
from services.ml_service import predict_malware


def perform_analysis(
    file_path,
    original_name=None,
    original_hash=None
):

    warnings = []

    # General forensic analysis
    file_analysis = analyze_file(
        file_path, original_name
    )

    detected_type = file_analysis[
        "signature_analysis"
    ]["detected_type"]

    current_hash = file_analysis[
        "hashes"
    ]["sha256"]

    # Evidence integrity verification
    integrity_verified = None

    if original_hash:
        integrity_verified = (
            current_hash.lower()
            == original_hash.lower()
        )
    else:
        warnings.append(
            "Original hash not provided"
        )

    integrity_analysis = {
        "original_hash": original_hash,
        "current_hash": current_hash,
        "integrity_verified": integrity_verified
    }

    image_analysis = None
    pdf_analysis = None

    ml_analysis = {
        "success": False,
        "prediction": "Not Applicable",
        "reason": (
            "ML classification supports "
            "Windows PE executable files only"
        )
    }

    # Image forensic analysis
    if detected_type in [
        "JPEG", "PNG", "GIF", "BMP",
        "JPEG Image", "PNG Image",
        "GIF Image", "BMP Image"
    ]:
        image_analysis = analyze_image(file_path)

        if not image_analysis.get("success"):
            warnings.append(
                "Image analysis incomplete"
            )

    # PDF forensic analysis
    if detected_type == "PDF Document":

        pdf_analysis = analyze_pdf(file_path)

        if not pdf_analysis.get("success"):
            warnings.append(
                "PDF analysis incomplete"
            )

        if pdf_analysis.get("encrypted"):
            warnings.append(
                "PDF is encrypted"
            )

    # Windows executable ML analysis
    with open(file_path, "rb") as file:
        is_pe_candidate = file.read(2) == b"MZ"

    if is_pe_candidate:

        if integrity_verified is False:

            ml_analysis = {
                "success": False,
                "prediction": "Skipped",
                "reason": "Evidence integrity failed"
            }

        else:
            ml_analysis = predict_malware(file_path)

            if original_name:
                ml_analysis["file_name"] = original_name

            if not ml_analysis.get("success"):
                warnings.append(
                    "ML prediction unavailable"
                )
            else:
                warnings.append(
                    "ML prediction is experimental "
                    "and does not establish file safety"
                )

    # Existing rule-based risk analysis
    risk_analysis = calculate_risk(
        file_analysis,
        pdf_analysis,
        integrity_verified
    )

    return {
        "success": True,
        "engine": "ForensicAI",
        "engine_version": "1.1.0",
        "analyzed_at": datetime.now(
            timezone.utc
        ).isoformat(),
        "file_analysis": file_analysis,
        "integrity_analysis": integrity_analysis,
        "image_analysis": image_analysis,
        "pdf_analysis": pdf_analysis,
        "ml_analysis": ml_analysis,
        "risk_analysis": risk_analysis,
        "warnings": warnings,
        "analysis_status": (
            "Completed with warnings"
            if warnings else "Completed"
        )
    }
