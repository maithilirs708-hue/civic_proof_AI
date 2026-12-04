const express = require("express");
const cors = require("cors");
const { randomUUID } = require("node:crypto");
const path = require("node:path");
const { env } = require("./config/env");
const apiRoutes = require("./routes/apiRoutes");
const { errorHandler } = require("./middleware/errorHandler");
const {
  disableUnauthenticatedDemoRouteInProduction,
} = require("./middleware/demoSecurity");
const {
  loadSession,
  requireAuthenticated,
  requireUploadedAssetAccess,
} = require("./middleware/auth");
const { HttpError } = require("./utils/httpError");

const app = express();
const allowedOrigins = env.corsOrigin.split(",").map((origin) => origin.trim());

if (process.env.NODE_ENV === "production" && allowedOrigins.includes("*")) {
  throw new Error("Wildcard CORS origins are not allowed in production.");
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new HttpError(403, "CORS_ORIGIN_DENIED", "Origin is not allowed."));
    }
  },
}));
app.use(express.json({ limit: "10mb" }));
app.get(
  "/uploads/:filename",
  loadSession,
  disableUnauthenticatedDemoRouteInProduction,
  requireAuthenticated,
  requireUploadedAssetAccess,
  (req, res, next) => {
    res.sendFile(req.params.filename, { root: path.resolve(env.uploadDir) }, next);
  }
);
app.use("/api", apiRoutes);
app.use((req, _res, next) => {
  const error = new Error(`Route ${req.method} ${req.path} was not found.`);
  error.status = 404;
  error.code = "ROUTE_NOT_FOUND";
  next(error);
});
app.use(errorHandler);

module.exports = { app };
