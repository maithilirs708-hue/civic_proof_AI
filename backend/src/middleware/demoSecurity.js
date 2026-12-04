function disableUnauthenticatedDemoRouteInProduction(req, res, next) {
  if (process.env.NODE_ENV !== "production") {
    next();
    return;
  }

  res.status(503).json({
    error: {
      code: "AUTHENTICATION_NOT_CONFIGURED",
      message:
        "This demonstration API has no authenticated identity provider; this operation is disabled in production.",
    },
    requestId: req.requestId,
  });
}

module.exports = { disableUnauthenticatedDemoRouteInProduction };
