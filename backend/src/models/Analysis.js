
const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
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

        engine: {
            type: String,
            default: "ForensicAI"
        },

        engineVersion: {
            type: String,
            default: "1.0.0"
        },

        integrityVerified: {
            type: Boolean,
            default: null
        },

        riskScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        riskLevel: {
            type: String,
            enum: [
                "Low",
                "Moderate",
                "High",
                "Critical"
            ],
            required: true
        },

        suspicious: {
            type: Boolean,
            default: false
        },

        result: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },

        analyzedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

analysisSchema.index({
    evidenceId: 1,
    analyzedAt: -1
});

module.exports = mongoose.model(
    "Analysis",
    analysisSchema
);
