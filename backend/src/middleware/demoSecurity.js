function disableUnauthenticatedDemoRouteInProduction(req, res, next) {
  if (process.env.NODE_ENV !== "production" || req.auth) {
    next();
    return;
  }

  res.status(401).json({
    error: { code: "AUTHENTICATION_REQUIRED", message: "Sign in to continue." },
    requestId: req.requestId,
  });
}

module.exports = { disableUnauthenticatedDemoRouteInProduction };
