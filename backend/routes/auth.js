const express = require("express");
const { asyncHandler } = require("../middleware/errorHandler");
const { verifyToken } = require("../middleware/authMiddleware");
const auth = require("../controllers/authController");

const router = express.Router();

router.post("/register", asyncHandler(auth.register));
router.post("/login", asyncHandler(auth.login));
router.get("/profile", verifyToken, asyncHandler(auth.profile));

module.exports = router;
