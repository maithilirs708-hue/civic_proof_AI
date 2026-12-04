const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config();

const env = {
  port: Number.parseInt(process.env.PORT || process.env.API_PORT || "4000", 10),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civicproof",
  corsOrigin: process.env.CLIENT_ORIGIN || process.env.CORS_ORIGIN || "http://localhost:3000",
  uploadDir: path.resolve(process.env.UPLOAD_DIR || "backend/uploads"),
  maxUploadBytes: Number.parseInt(
    process.env.MAX_FILE_SIZE || process.env.MAX_UPLOAD_BYTES || `${5 * 1024 * 1024}`,
    10
  ),
};

module.exports = { env };
