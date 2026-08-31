const express = require("express");
const analyticsController = require("../controllers/analyticsController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/top-cited", asyncHandler(analyticsController.getTopCited));
router.get("/author-impact", asyncHandler(analyticsController.getAuthorImpact));
router.get("/collaborations", asyncHandler(analyticsController.getCollaborations));
router.get("/trending-keywords", asyncHandler(analyticsController.getTrendingKeywords));

module.exports = router;
