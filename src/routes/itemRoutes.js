const express = require("express");

const {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
} = require("../controllers/itemController");

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Create Lost/Found Item + optional image
router.post(
  "/",
  protect,
  upload.single("image"),
  createItem
);

// Get all items + search/filter
router.get("/", getItems);

// Get single item
router.get("/:id", getItemById);

// Update item - only logged-in owner
router.patch("/:id", protect, updateItem);

// Delete item - only logged-in owner
router.delete("/:id", protect, deleteItem);

module.exports = router;