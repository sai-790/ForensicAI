const express = require("express");
const router = express.Router();

const { authorize } = require("../middleware/authMiddleware");

const {
  getEvidenceCustody
} = require("../controllers/custodyController");

router.get(
  "/:evidenceId",
  authorize("admin", "investigator"),
  getEvidenceCustody
);

module.exports = router;
