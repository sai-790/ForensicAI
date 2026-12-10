const Case = require("../models/Case");
const Evidence = require("../models/Evidence");
const Analysis = require("../models/Analysis");
const CustodyLog = require("../models/CustodyLog");
const { randomUUID } = require("crypto");

exports.createCase = async (req, res) => {
  try {
    const {
      title,
      description,
      investigator,
      category,
      priority,
      status
    } = req.body;

    const newCase = await Case.create({
      caseId: `CASE-${randomUUID()}`,
      title,
      description,
      investigator,
      category,
      priority,
      status: req.user?.role === "admin" ? status : "Open"
    });

    res.status(201).json({
      success: true,
      data: newCase
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500)
      .json({
        success: false,
        message: "Unable to create case"
      });
  }
};

exports.getCases = async (req, res) => {
  try {
    const cases = await Case.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      total: cases.length,
      data: cases
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve cases"
    });
  }
};

exports.getCase = async (req, res) => {
  try {
    const result = await Case.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Case not found"
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500)
      .json({
        success: false,
        message: "Unable to retrieve case"
      });
  }
};

exports.updateCase = async (req, res) => {
  try {
    if (
      req.user?.role !== "admin" &&
      Object.hasOwn(req.body, "status")
    ) {
      return res.status(403).json({
        success: false,
        message: "Only administrators can change case status"
      });
    }

    const allowed = [
      "title",
      "description",
      "investigator",
      "category",
      "priority",
      "status"
    ];

    const updates = {};

    for (const field of allowed) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    const result = await Case.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Case not found"
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(
      ["CastError", "ValidationError"].includes(error.name)
        ? 400 : 500
    ).json({
      success: false,
      message: "Unable to update case"
    });
  }
};

exports.deleteCase = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only administrators can delete cases"
      });
    }

    const existingCase = await Case.findById(req.params.id);

    if (!existingCase) {
      return res.status(404).json({
        success: false,
        message: "Case not found"
      });
    }

    const [evidence, analysis, custody] = await Promise.all([
      Evidence.exists({ caseId: existingCase._id }),
      Analysis.exists({ caseId: existingCase._id }),
      CustodyLog.exists({ caseId: existingCase._id })
    ]);

    if (evidence || analysis || custody) {
      return res.status(409).json({
        success: false,
        message: "Deletion blocked: This case contains forensic records."
      });
    }

    return res.status(409).json({
      success: false,
      message: "Permanent deletion is disabled. Preserve or close the case instead."
    });

  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500)
      .json({
        success: false,
        message: "Unable to process case deletion"
      });
  }
};

