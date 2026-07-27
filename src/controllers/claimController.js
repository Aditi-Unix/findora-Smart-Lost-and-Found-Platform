const Claim = require("../models/Claim");
const Item = require("../models/Item");

// Create a claim
const createClaim = async (req, res) => {
  try {
    const { itemId, message, proof } = req.body;

    // Check required fields
    if (!itemId || !message || !proof) {
      return res.status(400).json({
        message: "Item ID, message and proof are required",
      });
    }

    // Check item exists
    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    // Closed/resolved item cannot be claimed
    if (item.status !== "open") {
      return res.status(400).json({
        message: "This item is no longer available for claiming",
      });
    }

    // Reporter cannot claim their own item
    if (item.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot claim your own reported item",
      });
    }

    // Prevent duplicate pending claim
    const existingClaim = await Claim.findOne({
      item: itemId,
      claimedBy: req.user._id,
      status: "pending",
    });

    if (existingClaim) {
      return res.status(400).json({
        message: "You have already claimed this item",
      });
    }

    const claim = await Claim.create({
      item: itemId,
      claimedBy: req.user._id,
      message,
      proof,
    });

    return res.status(201).json({
      message: "Claim submitted successfully",
      claim,
    });
  } catch (error) {
    console.error("Create Claim Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const updateClaimStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Only these two values allowed
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected",
      });
    }

    // Find claim and its item
    const claim = await Claim.findById(req.params.id).populate("item");

    if (!claim) {
      return res.status(404).json({
        message: "Claim not found",
      });
    }

    // Only item reporter can approve/reject claim
    if (
      claim.item.reportedBy.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You are not allowed to manage this claim",
      });
    }

    // Prevent changing an already processed claim
    if (claim.status !== "pending") {
      return res.status(400).json({
        message: "Claim has already been processed",
      });
    }

    claim.status = status;
    await claim.save();

    // If approved, mark item as resolved
    if (status === "approved") {
      claim.item.status = "resolved";
      await claim.item.save();
    }

    return res.status(200).json({
      message: `Claim ${status} successfully`,
      claim,
    });

  } catch (error) {
    console.error("Update Claim Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createClaim,
  updateClaimStatus,
};