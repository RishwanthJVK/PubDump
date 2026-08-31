const express = require("express");
const authorController = require("../controllers/authorController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(authorController.listAuthors));
router.get("/:id", asyncHandler(authorController.getAuthor));
router.post("/", asyncHandler(authorController.createAuthor));

module.exports = router;
