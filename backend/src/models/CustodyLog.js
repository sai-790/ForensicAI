const mongoose = require("mongoose");

const custodyLogSchema = new mongoose.Schema(
  {
    evidenceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Evidence",
      required: true,
      index: true
    },

    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: true
    },

    action: {
      type: String,
      enum: [
        "UPLOADED",
        "VIEWED",
        "ANALYZED",
        "INTEGRITY_VERIFIED",
        "INTEGRITY_FAILED",
        "REPORT_GENERATED"
      ],
      required: true
    },

    performedBy: {
      type: String,
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    sha256: {
      type: String,
      default: ""
    },

    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "CustodyLog",
  custodyLogSchema
);