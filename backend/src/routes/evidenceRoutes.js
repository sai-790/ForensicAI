const express = require("express");
const multer = require("multer");
const router = express.Router();

const upload = require("../middleware/upload");
const { authorize } = require("../middleware/authMiddleware");

const {
  uploadEvidence,
  getAllEvidence
} = require("../controllers/evidenceController");

router.post(
  "/upload",
  authorize("admin", "investigator"),
  upload.single("file"),
  uploadEvidence
);

router.get(
  "/",
  authorize("admin", "investigator"),
  getAllEvidence
);

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  next(err);
});

module.exports = router;
