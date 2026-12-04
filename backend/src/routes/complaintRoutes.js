const express = require("express");
const controller = require("../controllers/complaintController");
const {
  requireComplaintAccess,
  requireComplaintReferenceAccess,
  requireAuthenticated,
  requireRole,
} = require("../middleware/auth");

const router = express.Router();
router.use(requireAuthenticated);
router.get("/", controller.list);
router.post(
  "/",
  requireRole("Citizen"),
  controller.create
);
router.get(
  "/reference/:referenceId",
  requireComplaintReferenceAccess,
  controller.getByReference
);
router.get(
  "/:id",
  requireComplaintAccess,
  controller.getById
);
router.patch(
  "/:id/review",
  requireRole("Officer"),
  requireComplaintAccess,
  controller.reviewComplaint
);
router.patch(
  "/:id/status",
  requireRole("Officer"),
  requireComplaintAccess,
  controller.updateStatus
);
router.post(
  "/:id/remarks",
  requireRole("Officer"),
  requireComplaintAccess,
  controller.addRemarks
);
router.post(
  "/:id/analyze",
  requireComplaintAccess,
  controller.analyze
);
router.get(
  "/:id/timeline",
  requireComplaintAccess,
  controller.timeline
);
router.post(
  "/:id/verify",
  requireRole("Citizen"),
  requireComplaintAccess,
  (req, res, next) => {
  req.params.resolutionId = "unused";
  return require("../controllers/resolutionController").verifyPublic(req, res, next);
  }
);
router.post(
  "/:id/dispute",
  requireRole("Citizen"),
  requireComplaintAccess,
  require("../controllers/resolutionController").dispute
);
router.patch(
  "/:id",
  requireRole("Officer"),
  requireComplaintAccess,
  controller.update
);
router.get(
  "/:id/analysis",
  requireComplaintAccess,
  controller.getAnalysis
);
router.get(
  "/:id/resolution",
  requireComplaintAccess,
  require("../controllers/resolutionController").get
);
router.post(
  "/:id/resolution",
  requireRole("Officer"),
  requireComplaintAccess,
  require("../controllers/resolutionController").submit
);
router.post(
  "/:id/resolution/:resolutionId/verification",
  requireRole("Citizen"),
  requireComplaintAccess,
  require("../controllers/resolutionController").verify
);

module.exports = router;
