const mongoose = require("mongoose");
const Evidence = require("../models/Evidence");

const {
  getCustodyHistory
} = require("../services/custodyService");

const getEvidenceCustody = async (req, res) => {
  try {
    const { evidenceId } = req.params;

    // Validate Evidence ID
    if (!mongoose.isValidObjectId(evidenceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Evidence ID"
      });
    }

    // Check evidence existence
    const evidence = await Evidence.findById(evidenceId);

    if (!evidence) {
      return res.status(404).json({
        success: false,
        message: "Evidence not found"
      });
    }

    // Retrieve custody history
    const history = await getCustodyHistory(evidenceId);

    return res.status(200).json({
      success: true,
      evidenceId: evidence._id,
      fileName: evidence.originalName,
      sha256: evidence.sha256,
      total: history.length,
      history: history
    });

  } catch (error) {
    console.error("Custody history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve custody history"
    });
  }
};

module.exports = {
  getEvidenceCustody
};