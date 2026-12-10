
const analyzeEvidenceFile = async (evidence) => {
    const response = await fetch(
        "http://127.0.0.1:8000/analyze",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                file_name: evidence.fileName,
                original_name: evidence.originalName,
                original_hash: evidence.sha256
            }),
            signal: AbortSignal.timeout(120000)
        }
    );

    if (!response.ok) {
        throw new Error(
            `Forensic engine error: ${response.status}`
        );
    }

    const result = await response.json();

    if (result.success !== true) {
        throw new Error("Forensic analysis failed");
    }

    return result;
};

module.exports = { analyzeEvidenceFile };
