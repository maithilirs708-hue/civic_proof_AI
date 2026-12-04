const express = require("express");
const controller = require("../controllers/complaintController");

const router = express.Router();
router.get("/", controller.list);
router.post("/", controller.create);
router.get("/reference/:referenceId", controller.getByReference);
router.get("/:id", controller.getById);
router.patch("/:id/review", controller.reviewComplaint);
router.patch("/:id/status", controller.updateStatus);
router.post("/:id/remarks", controller.addRemarks);
router.post("/:id/analyze", controller.analyze);
router.get("/:id/timeline", controller.timeline);
router.post("/:id/verify", (req, res, next) => {
  req.params.resolutionId = "unused";
  return require("../controllers/resolutionController").verifyPublic(req, res, next);
});
router.post("/:id/dispute", require("../controllers/resolutionController").dispute);
router.patch("/:id", controller.update);
router.get("/:id/analysis", controller.getAnalysis);
router.get("/:id/resolution", require("../controllers/resolutionController").get);
router.post("/:id/resolution", require("../controllers/resolutionController").submit);
router.post("/:id/resolution/:resolutionId/verification", require("../controllers/resolutionController").verify);

module.exports = router;
