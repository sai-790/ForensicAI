const express = require("express");
const router = express.Router();

const { authorize } = require("../middleware/authMiddleware");

const {
  analyzeEvidence,
  getAnalysisHistory
} = require("../controllers/analysisController");

router.post(
  "/:evidenceId",
  authorize("admin", "investigator"),
  analyzeEvidence
);

router.get(
  "/:evidenceId",
  authorize("admin", "investigator"),
  getAnalysisHistory
);

module.exports = router;
