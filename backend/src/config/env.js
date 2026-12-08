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
  geocoderBaseUrl: (process.env.GEOCODER_BASE_URL || "https://nominatim.openstreetmap.org").replace(/\/$/, ""),
  photonBaseUrl: (process.env.PHOTON_BASE_URL || "https://photon.komoot.io").replace(/\/$/, ""),
  geocoderUserAgent: process.env.GEOCODER_USER_AGENT || "CivicProof-AI/0.1 (civic-grievance-demo)",
  geocoderTimeoutMs: Number.parseInt(process.env.GEOCODER_TIMEOUT_MS || "5000", 10),
  aiVisionApiKey: process.env.AI_VISION_API_KEY || null,
  aiVisionBaseUrl: (process.env.AI_VISION_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, ""),
  aiVisionModel: process.env.AI_VISION_MODEL || "gpt-4o-mini",
  aiVisionTimeoutMs: Number.parseInt(process.env.AI_VISION_TIMEOUT_MS || "30000", 10),
  aiVisionProvider: (process.env.AI_VISION_PROVIDER || "openai").toLowerCase(),
  ollamaBaseUrl: (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, ""),
  ollamaModel: process.env.OLLAMA_MODEL || null,
  ollamaTimeoutMs: Number.parseInt(process.env.OLLAMA_TIMEOUT_MS || "120000", 10),
};

module.exports = { env };
