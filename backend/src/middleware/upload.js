const fs = require("node:fs");
const multer = require("multer");
const { randomUUID } = require("node:crypto");
const { env } = require("../config/env");

fs.mkdirSync(env.uploadDir, { recursive: true });

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const extensionByType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, env.uploadDir),
  filename: (_req, file, callback) => {
    callback(null, `${randomUUID()}${extensionByType[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Only JPEG, PNG, and WebP image uploads are supported.");
      error.status = 415;
      error.code = "UNSUPPORTED_MEDIA_TYPE";
      callback(error);
      return;
    }
    callback(null, true);
  },
});

module.exports = { upload };
