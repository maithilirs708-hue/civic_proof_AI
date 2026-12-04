const express = require("express");
const controller = require("../controllers/authController");
const { asyncHandler } = require("../utils/asyncHandler");
const { createRateLimiter } = require("../middleware/rateLimit");
const { requireAuthenticated } = require("../middleware/auth");

const router = express.Router();
const registrationLimit = createRateLimiter({ limit: 5, windowMs: 15 * 60 * 1000 });
const loginLimit = createRateLimiter({ limit: 10, windowMs: 15 * 60 * 1000 });

router.post("/register", registrationLimit, asyncHandler(controller.register));
router.post("/login", loginLimit, asyncHandler(controller.login));
router.post("/logout", requireAuthenticated, asyncHandler(controller.logout));
router.get("/me", controller.me);

module.exports = router;
