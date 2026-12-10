
def calculate_risk(
    file_analysis,
    pdf_analysis=None,
    integrity_verified=None
):
    score = 0
    reasons = []

    signature = file_analysis.get("signature_analysis", {})
    entropy = file_analysis.get("entropy_analysis", {})

    if signature.get("extension_match") is False:
        score += 35
        reasons.append("File signature and extension mismatch")

    if signature.get("detected_type") in [
        "Windows Executable Candidate",
        "ELF Binary"
    ]:
        score += 20
        reasons.append("Executable file detected")

    if (
        entropy.get("entropy", 0) >= 7.5
        and entropy.get("file_size", 0) >= 1024
    ):
        score += 15
        reasons.append("Very high byte randomness")

    if pdf_analysis and pdf_analysis.get("success"):

        if pdf_analysis.get("javascript_detected"):
            score += 25
            reasons.append("PDF JavaScript indicator detected")

        if pdf_analysis.get("open_action_detected"):
            score += 10
            reasons.append("PDF open action detected")

        if pdf_analysis.get("additional_actions_detected"):
            score += 10
            reasons.append("PDF additional actions detected")

        if pdf_analysis.get("embedded_files_detected"):
            score += 15
            reasons.append("PDF embedded files detected")

    if integrity_verified is False:
        score += 75
        reasons.append("Evidence SHA-256 integrity mismatch")

    score = min(score, 100)

    if score >= 75:
        risk_level = "Critical"
    elif score >= 50:
        risk_level = "High"
    elif score >= 25:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "suspicious": score >= 25,
        "reasons": reasons or [
            "No configured risk indicators detected"
        ],
        "method": "Rule-Based Analysis",
        "malware_confirmed": False
    }
