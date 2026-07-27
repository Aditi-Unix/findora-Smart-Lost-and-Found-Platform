const Item = require("../models/Item");
const cloudinary = require("../config/cloudinary");


// ==============================
// CREATE LOST / FOUND ITEM
// ==============================
const createItem = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      type,
      location,
      date,
    } = req.body;

    // Required fields check
    if (
      !title ||
      !description ||
      !category ||
      !type ||
      !location ||
      !date
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    let imageUrl = null;

    // If user uploaded an image
    if (req.file) {
      const uploadResult = await new Promise(
        (resolve, reject) => {
          const uploadStream =
            cloudinary.uploader.upload_stream(
              {
                folder: "findora/items",
              },
              (error, result) => {
                if (error) {
                  reject(error);
                } else {
                  resolve(result);
                }
              }
            );

          uploadStream.end(req.file.buffer);
        }
      );

      imageUrl = uploadResult.secure_url;
    }

    // Save item in MongoDB
    const item = await Item.create({
      title,
      description,
      category,
      type,
      location,
      date,
      image: imageUrl,

      // Comes from JWT middleware
      reportedBy: req.user._id,
    });

    return res.status(201).json({
      message: `${type} item reported successfully`,
      item,
    });

  } catch (error) {
    console.error("Create Item Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// ==============================
// GET ALL ITEMS + FILTER/SEARCH
// ==============================
const getItems = async (req, res) => {
  try {
    const {
      type,
      category,
      location,
      status,
      search,
    } = req.query;

    const filter = {};

    if (type) {
      filter.type = type;
    }

    if (category) {
      filter.category = category;
    }

    if (status) {
      filter.status = status;
    }

    if (location) {
      filter.location = {
        $regex: location,
        $options: "i",
      };
    }

    // Search title + description
    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const items = await Item.find(filter)
      .populate("reportedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: items.length,
      items,
    });

  } catch (error) {
    console.error("Get Items Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// ==============================
// GET SINGLE ITEM
// ==============================
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("reportedBy", "name email");

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    return res.status(200).json({
      item,
    });

  } catch (error) {
    console.error("Get Item Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// ==============================
// UPDATE ITEM
// ==============================
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    // Only person who reported item can update it
    if (
      item.reportedBy.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "You are not allowed to update this item",
      });
    }

    const updatedItem =
      await Item.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );

    return res.status(200).json({
      message: "Item updated successfully",
      item: updatedItem,
    });

  } catch (error) {
    console.error("Update Item Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// ==============================
// DELETE ITEM
// ==============================
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    // Only owner can delete
    if (
      item.reportedBy.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "You are not allowed to delete this item",
      });
    }

    await item.deleteOne();

    return res.status(200).json({
      message: "Item deleted successfully",
    });

  } catch (error) {
    console.error("Delete Item Error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
};