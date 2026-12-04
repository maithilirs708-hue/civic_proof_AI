const express = require("express");
const controller = require("../controllers/complaintController");
const { disableUnauthenticatedDemoRouteInProduction } = require("../middleware/demoSecurity");
const {
  requireComplaintAccess,
  requireComplaintReferenceAccess,
  requireRole,
} = require("../middleware/auth");

const router = express.Router();
router.get("/", disableUnauthenticatedDemoRouteInProduction, controller.list);
router.post(
  "/",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Citizen"),
  controller.create
);
router.get(
  "/reference/:referenceId",
  disableUnauthenticatedDemoRouteInProduction,
  requireComplaintReferenceAccess,
  controller.getByReference
);
router.get(
  "/:id",
  disableUnauthenticatedDemoRouteInProduction,
  requireComplaintAccess,
  controller.getById
);
router.patch(
  "/:id/review",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Officer"),
  requireComplaintAccess,
  controller.reviewComplaint
);
router.patch(
  "/:id/status",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Officer"),
  requireComplaintAccess,
  controller.updateStatus
);
router.post(
  "/:id/remarks",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Officer"),
  requireComplaintAccess,
  controller.addRemarks
);
router.post(
  "/:id/analyze",
  disableUnauthenticatedDemoRouteInProduction,
  requireComplaintAccess,
  controller.analyze
);
router.get(
  "/:id/timeline",
  disableUnauthenticatedDemoRouteInProduction,
  requireComplaintAccess,
  controller.timeline
);
router.post(
  "/:id/verify",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Citizen"),
  requireComplaintAccess,
  (req, res, next) => {
  req.params.resolutionId = "unused";
  return require("../controllers/resolutionController").verifyPublic(req, res, next);
  }
);
router.post(
  "/:id/dispute",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Citizen"),
  requireComplaintAccess,
  require("../controllers/resolutionController").dispute
);
router.patch(
  "/:id",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Officer"),
  requireComplaintAccess,
  controller.update
);
router.get(
  "/:id/analysis",
  disableUnauthenticatedDemoRouteInProduction,
  requireComplaintAccess,
  controller.getAnalysis
);
router.get(
  "/:id/resolution",
  disableUnauthenticatedDemoRouteInProduction,
  requireComplaintAccess,
  require("../controllers/resolutionController").get
);
router.post(
  "/:id/resolution",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Officer"),
  requireComplaintAccess,
  require("../controllers/resolutionController").submit
);
router.post(
  "/:id/resolution/:resolutionId/verification",
  disableUnauthenticatedDemoRouteInProduction,
  requireRole("Citizen"),
  requireComplaintAccess,
  require("../controllers/resolutionController").verify
);

module.exports = router;
