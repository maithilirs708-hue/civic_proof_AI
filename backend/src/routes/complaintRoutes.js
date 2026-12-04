const express = require("express");
const controller = require("../controllers/complaintController");
const {
  disableUnauthenticatedDemoRouteInProduction,
} = require("../middleware/demoSecurity");

const router = express.Router();
router.get("/", disableUnauthenticatedDemoRouteInProduction, controller.list);
router.post("/", controller.create);
router.get(
  "/reference/:referenceId",
  disableUnauthenticatedDemoRouteInProduction,
  controller.getByReference
);
router.get("/:id", disableUnauthenticatedDemoRouteInProduction, controller.getById);
router.patch(
  "/:id/review",
  disableUnauthenticatedDemoRouteInProduction,
  controller.reviewComplaint
);
router.patch(
  "/:id/status",
  disableUnauthenticatedDemoRouteInProduction,
  controller.updateStatus
);
router.post(
  "/:id/remarks",
  disableUnauthenticatedDemoRouteInProduction,
  controller.addRemarks
);
router.post(
  "/:id/analyze",
  disableUnauthenticatedDemoRouteInProduction,
  controller.analyze
);
router.get(
  "/:id/timeline",
  disableUnauthenticatedDemoRouteInProduction,
  controller.timeline
);
router.post("/:id/verify", disableUnauthenticatedDemoRouteInProduction, (req, res, next) => {
  req.params.resolutionId = "unused";
  return require("../controllers/resolutionController").verifyPublic(req, res, next);
});
router.post(
  "/:id/dispute",
  disableUnauthenticatedDemoRouteInProduction,
  require("../controllers/resolutionController").dispute
);
router.patch("/:id", disableUnauthenticatedDemoRouteInProduction, controller.update);
router.get(
  "/:id/analysis",
  disableUnauthenticatedDemoRouteInProduction,
  controller.getAnalysis
);
router.get(
  "/:id/resolution",
  disableUnauthenticatedDemoRouteInProduction,
  require("../controllers/resolutionController").get
);
router.post(
  "/:id/resolution",
  disableUnauthenticatedDemoRouteInProduction,
  require("../controllers/resolutionController").submit
);
router.post(
  "/:id/resolution/:resolutionId/verification",
  disableUnauthenticatedDemoRouteInProduction,
  require("../controllers/resolutionController").verify
);

module.exports = router;
