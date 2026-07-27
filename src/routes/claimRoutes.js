const express = require("express");

const {
  createClaim,
  updateClaimStatus,
} = require("../controllers/claimController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Submit new claim
router.post("/", protect, createClaim);

// Approve or reject claim
router.patch("/:id/status", protect, updateClaimStatus);

module.exports = router;