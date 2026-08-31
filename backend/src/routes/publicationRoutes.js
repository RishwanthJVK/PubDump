const express = require("express");
const publicationController = require("../controllers/publicationController");
const asyncHandler = require("../utils/asyncHandler");
const { protect } = require("../middleware/auth");

const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/papers";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".pdf" && ext !== ".doc" && ext !== ".docx") {
      return cb(new Error("Only PDFs and Word documents are allowed"));
    }
    cb(null, true);
  },
});

router.get("/", asyncHandler(publicationController.listPublications));
router.get("/:id", asyncHandler(publicationController.getPublication));
router.post(
  "/",
  protect,
  upload.single("file"),
  asyncHandler(publicationController.createPublication)
);

module.exports = router;
