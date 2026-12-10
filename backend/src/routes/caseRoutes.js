const express = require("express");
const router = express.Router();

const {
  authorize
} = require("../middleware/authMiddleware");

const {
  createCase,
  getCases,
  getCase,
  updateCase,
  deleteCase
} = require("../controllers/caseController");

router.post(
  "/",
  authorize("admin", "investigator"),
  createCase
);

router.get(
  "/",
  authorize("admin", "investigator"),
  getCases
);

router.get(
  "/:id",
  authorize("admin", "investigator"),
  getCase
);

router.put(
  "/:id",
  authorize("admin", "investigator"),
  updateCase
);

router.delete(
  "/:id",
  authorize("admin"),
  deleteCase
);

module.exports = router;
