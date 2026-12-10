const CustodyLog = require("../models/CustodyLog");

const createCustodyLog = async ({
  evidenceId,
  caseId,
  action,
  performedBy,
  description = "",
  sha256 = ""
}) => {
  try {
    const log = await CustodyLog.create({
      evidenceId,
      caseId,
      action,
      performedBy,
      description,
      sha256,
      timestamp: new Date()
    });

    return log;

  } catch (error) {
    console.error("Custody log error:", error.message);
    throw error;
  }
};

const getCustodyHistory = async (evidenceId) => {
  return await CustodyLog.find({
    evidenceId
  }).sort({ timestamp: 1, _id: 1 });
};

module.exports = {
  createCustodyLog,
  getCustodyHistory
};