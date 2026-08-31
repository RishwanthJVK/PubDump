const express = require("express");
const analyticsRoutes = require("./analyticsRoutes");
const authRoutes = require("./authRoutes");
const authorRoutes = require("./authorRoutes");
const publicationRoutes = require("./publicationRoutes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "research-publication-api",
  });
});

router.use("/auth", authRoutes);
router.use("/authors", authorRoutes);
router.use("/publications", publicationRoutes);
router.use("/analytics", analyticsRoutes);

module.exports = router;
