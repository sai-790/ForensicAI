const mongoose = require("mongoose");

const evidenceSchema = new mongoose.Schema(
  {
    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: true
    },

    originalName: {
      type: String,
      required: true
    },

    fileName: {
      type: String,
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    fileType: {
      type: String,
      required: true
    },

    fileSize: {
      type: Number,
      required: true
    },

    sha256: {
      type: String,
      required: true
    },

    metadata: {
      originalName: String,
      extension: String,
      mimeType: String,
      sizeInBytes: Number,
      sizeInKB: Number,
      createdTime: Date,
      modifiedTime: Date,
      extractedAt: Date
    },

    status: {
      type: String,
      enum: ["Uploaded", "Analyzing", "Analyzed"],
      default: "Uploaded"
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Evidence",
  evidenceSchema
);