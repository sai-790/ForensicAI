const Evidence = require("../models/Evidence");
const Case = require("../models/Case");
const mongoose = require("mongoose");
const crypto = require("crypto");
const fs = require("fs");

const extractMetadata = require("../services/metadataService");

const {
  createCustodyLog
} = require("../services/custodyService");

// Generate SHA-256 Hash
const generateHash = (filePath) => {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);

    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(hash.digest("hex")));
  });
};

// Upload Digital Evidence
const uploadEvidence = async (req, res) => {
  let saved = false;

  try {
    const { caseId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No evidence file uploaded"
      });
    }

    if (!mongoose.isValidObjectId(caseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Case ID"
      });
    }

    const existingCase = await Case.findById(caseId);

    if (!existingCase) {
      return res.status(404).json({
        success: false,
        message: "Case not found"
      });
    }

    // Closed Case Protection
    if (existingCase.status === "Closed") {
      return res.status(409).json({
        success: false,
        message: "Evidence upload blocked: This investigation case is closed."
      });
    }

    // Generate SHA-256 Hash
    const sha256 = await generateHash(req.file.path);

    // Extract Metadata
    const metadata = await extractMetadata(req.file);

    // Recheck Case Status Before Saving
    const currentCase = await Case.findById(caseId);

    if (!currentCase || currentCase.status === "Closed") {
      return res.status(409).json({
        success: false,
        message: "Evidence upload blocked: Case is unavailable or closed."
      });
    }

    // Save Evidence
    const evidence = await Evidence.create({
      caseId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      sha256,
      metadata,
      status: "Uploaded"
    });

    saved = true;

    // Authenticated Chain of Custody
    try {
      await createCustodyLog({
        evidenceId: evidence._id,
        caseId: evidence.caseId,
        action: "UPLOADED",
        performedBy: `${req.user.name} (${req.user.email}) [ID: ${req.user._id}]`,
        description: "Digital evidence uploaded successfully",
        sha256: evidence.sha256
      });

    } catch (logError) {
      console.error("Custody log error:", logError.message);

      return res.status(201).json({
        success: true,
        warning: "Evidence saved but custody logging failed",
        data: evidence
      });
    }

    return res.status(201).json({
      success: true,
      message: "Evidence uploaded and custody log created successfully",
      data: evidence
    });

  } catch (error) {
    console.error("Evidence upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Evidence upload failed"
    });

  } finally {
    if (req.file && !saved) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
  }
};

// Get All Evidence
const getAllEvidence = async (req, res) => {
  try {
    const evidence = await Evidence.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: evidence.length,
      data: evidence
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve evidence"
    });
  }
};

module.exports = {
  uploadEvidence,
  getAllEvidence
};
