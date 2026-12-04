const { asyncHandler } = require("../utils/asyncHandler");
const { findSession } = require("../services/authService");
const Complaint = require("../models/Complaint");
const UploadedAsset = require("../models/UploadedAsset");
const { HttpError } = require("../utils/httpError");

const COOKIE_NAME = "civicproof_session";

function getCookie(req, name) {
  const cookies = req.headers.cookie?.split(";") ?? [];
  const cookie = cookies.find((item) => item.trim().startsWith(`${name}=`));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.trim().slice(name.length + 1));
  } catch {
    return null;
  }
}

const loadSession = asyncHandler(async (req, _res, next) => {
  const token = getCookie(req, COOKIE_NAME);
  if (token && /^[a-f0-9]{64}$/i.test(token)) {
    req.auth = await findSession(token);
    if (req.auth) req.sessionToken = token;
  }
  next();
});

function requireAuthenticated(req, _res, next) {
  if (process.env.NODE_ENV !== "production" || req.auth) {
    next();
    return;
  }
  next(new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
}

function requireRole(role) {
  return (req, _res, next) => {
    if (process.env.NODE_ENV !== "production") {
      next();
      return;
    }
    if (!req.auth) {
      next(new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue."));
      return;
    }
    if (req.auth.user.role !== role) {
      next(new HttpError(403, "FORBIDDEN", "You do not have permission to perform this action."));
      return;
    }
    next();
  };
}

const requireComplaintAccess = asyncHandler(async (req, _res, next) => {
  if (process.env.NODE_ENV !== "production") {
    next();
    return;
  }
  if (!req.auth) {
    throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  }
  if (req.auth.user.role === "Officer") {
    next();
    return;
  }
  const complaint = await Complaint.findById(req.params.id)
    .select("reporterUserId")
    .lean();
  if (
    !complaint ||
    String(complaint.reporterUserId ?? "") !== req.auth.user.id
  ) {
    throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  }
  next();
});

const requireComplaintReferenceAccess = asyncHandler(async (req, _res, next) => {
  if (process.env.NODE_ENV !== "production") {
    next();
    return;
  }
  if (!req.auth) {
    throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  }
  if (req.auth.user.role === "Officer") {
    next();
    return;
  }
  const complaint = await Complaint.findOne({
    referenceNumber: req.params.referenceId,
    reporterUserId: req.auth.user.id,
  }).select("_id").lean();
  if (!complaint) {
    throw new HttpError(404, "COMPLAINT_NOT_FOUND", "Complaint was not found.");
  }
  next();
});

const requireUploadedAssetAccess = asyncHandler(async (req, _res, next) => {
  if (process.env.NODE_ENV !== "production") {
    next();
    return;
  }
  if (!req.auth) {
    throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue.");
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i.test(req.params.filename)) {
    throw new HttpError(404, "ASSET_NOT_FOUND", "Image was not found.");
  }
  if (req.auth.user.role === "Officer") {
    next();
    return;
  }
  const asset = await UploadedAsset.findOne({
    filename: req.params.filename,
    $or: [
      { ownerId: req.auth.user.id },
      { sharedWith: req.auth.user.id },
    ],
  }).select("_id").lean();
  if (!asset) {
    throw new HttpError(404, "ASSET_NOT_FOUND", "Image was not found.");
  }
  next();
});

function requireSameOriginForWrites(req, _res, next) {
  if (
    process.env.NODE_ENV !== "production" ||
    !req.auth ||
    !["POST", "PUT", "PATCH", "DELETE"].includes(req.method)
  ) {
    next();
    return;
  }
  const origin = req.get("origin");
  const allowedOrigins = (process.env.CLIENT_ORIGIN || process.env.CORS_ORIGIN || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (!origin || !allowedOrigins.includes(origin)) {
    next(new HttpError(403, "ORIGIN_NOT_ALLOWED", "Request origin is not allowed."));
    return;
  }
  next();
}

module.exports = {
  COOKIE_NAME,
  loadSession,
  requireAuthenticated,
  requireComplaintAccess,
  requireComplaintReferenceAccess,
  requireRole,
  requireSameOriginForWrites,
  requireUploadedAssetAccess,
};
