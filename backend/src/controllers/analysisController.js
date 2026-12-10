
const mongoose = require("mongoose");
const Evidence = require("../models/Evidence");
const Analysis = require("../models/Analysis");

const {
    analyzeEvidenceFile
} = require("../services/forensicService");

const {
    createCustodyLog
} = require("../services/custodyService");


const analyzeEvidence = async (req, res) => {
    try {
        const { evidenceId } = req.params;

        if (!mongoose.isValidObjectId(evidenceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Evidence ID"
            });
        }

        const evidence = await Evidence.findById(evidenceId);

        if (!evidence) {
            return res.status(404).json({
                success: false,
                message: "Evidence not found"
            });
        }

        // Call Python Forensic Engine
        const result = await analyzeEvidenceFile(evidence);

        const verified =
            result.integrity_analysis.integrity_verified;

        // Save complete analysis in MongoDB
        const analysis = await Analysis.create({
            evidenceId: evidence._id,
            caseId: evidence.caseId,
            engine: result.engine,
            engineVersion: result.engine_version,
            integrityVerified: verified,
            riskScore: result.risk_analysis.risk_score,
            riskLevel: result.risk_analysis.risk_level,
            suspicious: result.risk_analysis.suspicious,
            result: result,
            analyzedAt: new Date(result.analyzed_at)
        });

        // Record integrity verification
        await createCustodyLog({
            evidenceId: evidence._id,
            caseId: evidence.caseId,
            action: verified
                ? "INTEGRITY_VERIFIED"
                : "INTEGRITY_FAILED",
            performedBy: `${req.user.name} (${req.user.email}) [ID: ${req.user._id}]`,
            description: verified
                ? "Evidence SHA-256 integrity verified"
                : "Evidence SHA-256 integrity mismatch",
            sha256: result.integrity_analysis.current_hash
        });

        // Record forensic analysis
        await createCustodyLog({
            evidenceId: evidence._id,
            caseId: evidence.caseId,
            action: "ANALYZED",
            performedBy: `${req.user.name} (${req.user.email}) [ID: ${req.user._id}]`,
            description: `Forensic analysis completed. Analysis ID: ${analysis._id}`,
            sha256: result.integrity_analysis.current_hash
        });

        // Update evidence status
        evidence.status = "Analyzed";
        await evidence.save();

        return res.status(200).json({
            success: true,
            message: "Forensic analysis completed and saved",
            analysisId: analysis._id,
            evidenceId: evidence._id,
            data: result
        });

    } catch (error) {
        console.error("Analysis error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Forensic analysis failed"
        });
    }
};


const getAnalysisHistory = async (req, res) => {
    try {
        const { evidenceId } = req.params;

        if (!mongoose.isValidObjectId(evidenceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Evidence ID"
            });
        }

        const evidence = await Evidence.findById(evidenceId);

        if (!evidence) {
            return res.status(404).json({
                success: false,
                message: "Evidence not found"
            });
        }

        const analyses = await Analysis.find({
            evidenceId
        }).sort({ analyzedAt: -1 });

        return res.status(200).json({
            success: true,
            evidenceId,
            total: analyses.length,
            data: analyses
        });

    } catch (error) {
        console.error("History error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve analysis history"
        });
    }
};


module.exports = {
    analyzeEvidence,
    getAnalysisHistory
};

