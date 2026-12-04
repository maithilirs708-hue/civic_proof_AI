const express = require("express");
const complaints = require("./complaintRoutes");
const complaintController = require("../controllers/complaintController");
const analyticsController = require("../controllers/analyticsController");
const { upload } = require("../middleware/upload");
const { asyncHandler } = require("../utils/asyncHandler");
const { env } = require("../config/env");
const mongoose = require("mongoose");
const {
  disableUnauthenticatedDemoRouteInProduction,
} = require("../middleware/demoSecurity");

const router = express.Router();
router.get("/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    data: {
      status: connected ? "ok" : "degraded",
      database: connected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
});
router.use("/complaints", complaints);
router.get(
  "/notifications",
  disableUnauthenticatedDemoRouteInProduction,
  complaintController.notifications
);
router.get("/analytics", asyncHandler(analyticsController.summary));
router.get("/analytics/summary", asyncHandler(analyticsController.summary));
router.get("/analytics/categories", asyncHandler(analyticsController.categories));
router.get("/analytics/trends", asyncHandler(analyticsController.trends));
router.get("/analytics/wards", asyncHandler(analyticsController.wards));
router.get("/analytics/map", asyncHandler(analyticsController.map));
router.patch(
  "/analyses/:analysisId/review",
  disableUnauthenticatedDemoRouteInProduction,
  asyncHandler(complaintController.reviewAnalysis)
);
router.post(
  "/uploads",
  disableUnauthenticatedDemoRouteInProduction,
  upload.single("file"),
  (req, res, next) => {
    if (!req.file) {
      next(Object.assign(new Error("Choose an image to upload."), { status: 400, code: "MISSING_FILE" }));
      return;
    }
    res.status(201).json({
      data: {
        url: `${req.protocol}://${req.get("host")}/uploads/${encodeURIComponent(req.file.filename)}`,
        fileName: req.file.filename,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        maxSizeBytes: env.maxUploadBytes,
      },
    });
  }
);

module.exports = router;
