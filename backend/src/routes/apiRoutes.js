const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");
const complaints = require("./complaintRoutes");
const complaintController = require("../controllers/complaintController");
const analyticsController = require("../controllers/analyticsController");
const locationController = require("../controllers/locationController");
const { upload } = require("../middleware/upload");
const { asyncHandler } = require("../utils/asyncHandler");
const { loadSession, requireAuthenticated, requireRole, requireSameOriginForWrites } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");
const UploadedAsset = require("../models/UploadedAsset");
const { analyzeImage } = require("../services/aiVisionService");
const authRoutes = require("./authRoutes");
const { env } = require("../config/env");
const mongoose = require("mongoose");
const { HttpError } = require("../utils/httpError");

const router = express.Router();
const uploadLimit = createRateLimiter({ limit: 30, windowMs: 60 * 60 * 1000 });
const reverseGeocodeLimit = createRateLimiter({ limit: 60, windowMs: 60 * 1000 });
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
router.use(loadSession, requireSameOriginForWrites);
router.use("/auth", authRoutes);
router.use("/complaints", complaints);
router.get(
  "/location/reverse-geocode",
  requireAuthenticated,
  reverseGeocodeLimit,
  asyncHandler(locationController.reverseGeocode)
);
router.get(
  "/location/search",
  requireAuthenticated,
  reverseGeocodeLimit,
  asyncHandler(locationController.search)
);
router.get(
  "/notifications",
  requireAuthenticated,
  complaintController.notifications
);
router.get("/analytics", requireRole("Officer"), asyncHandler(analyticsController.summary));
router.get("/analytics/summary", requireRole("Officer"), asyncHandler(analyticsController.summary));
router.get("/analytics/categories", requireRole("Officer"), asyncHandler(analyticsController.categories));
router.get("/analytics/trends", requireRole("Officer"), asyncHandler(analyticsController.trends));
router.get("/analytics/wards", requireRole("Officer"), asyncHandler(analyticsController.wards));
router.get("/analytics/map", requireRole("Officer"), asyncHandler(analyticsController.map));
router.patch(
  "/analyses/:analysisId/review",
  requireRole("Officer"),
  asyncHandler(complaintController.reviewAnalysis)
);
function requireDatabase(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    next(new HttpError(503, "DATABASE_UNAVAILABLE", "The database is temporarily unavailable."));
    return;
  }
  next();
}

router.post(
  "/uploads",
  requireAuthenticated,
  uploadLimit,
  requireDatabase,
  upload.single("file"),
  asyncHandler(async (req, res, next) => {
    if (!req.file) {
      next(Object.assign(new Error("Choose an image to upload."), { status: 400, code: "MISSING_FILE" }));
      return;
    }
    try {
      await UploadedAsset.create({
        filename: req.file.filename,
        ownerId: req.auth?.user.id ?? null,
      });
    } catch (error) {
      try {
        await fs.unlink(req.file.path);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          throw new AggregateError(
            [error, cleanupError],
            "Upload metadata failed and the uploaded file could not be removed."
          );
        }
      }
      throw error;
    }
    res.status(201).json({
      data: {
        url: `/uploads/${encodeURIComponent(req.file.filename)}`,
        fileName: req.file.filename,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        maxSizeBytes: env.maxUploadBytes,
      },
    });
  })
);

router.post(
  "/uploads/analyze",
  requireAuthenticated,
  uploadLimit,
  requireDatabase,
  asyncHandler(async (req, res, next) => {
    const { fileName } = req.body;
    if (!fileName || typeof fileName !== "string" || fileName.trim().length === 0) {
      next(Object.assign(new Error("fileName is required."), { status: 400, code: "MISSING_FILENAME" }));
      return;
    }
    const filePath = path.resolve(env.uploadDir, fileName);
    const asset = await UploadedAsset.findOne({ filename: fileName }).lean();
    if (!asset) {
      next(Object.assign(new Error("Uploaded asset not found."), { status: 404, code: "ASSET_NOT_FOUND" }));
      return;
    }
    const ext = path.extname(fileName).toLowerCase();
    const mimeType = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }[ext] || "image/jpeg";
    const analysis = await analyzeImage(filePath, mimeType);
    res.json({ data: analysis });
  })
);

module.exports = router;
