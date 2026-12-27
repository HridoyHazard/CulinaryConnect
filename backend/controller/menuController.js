import asyncHandler from "../middleware/asyncHandler.js";
import Item, { MENU_CATEGORIES } from "../models/Items.js";
import httpError from "../utils/httpError.js";
import {
  cleanString,
  isValidHttpUrl,
  parsePositiveInteger,
} from "../utils/validators.js";

const MENU_FIELDS = [
  "name",
  "description",
  "price",
  "picture",
  "quantity",
  "category",
];

const validateMenuPayload = (body, { partial = false } = {}) => {
  const payload = {};
  const has = (field) => body[field] !== undefined;

  if (!partial) {
    if (!has("name")) throw httpError(400, "Item name is required");
    if (!has("description")) throw httpError(400, "Description is required");
    if (!has("price")) throw httpError(400, "Price is required");
    if (!has("picture")) throw httpError(400, "Image is required");
    if (!has("category")) throw httpError(400, "Category is required");
  }

  if (has("name")) {
    const name = cleanString(body.name);
    if (name.length < 2 || name.length > 100) {
      throw httpError(400, "Item name must be between 2 and 100 characters");
    }
    payload.name = name;
  }

  if (has("description")) {
    const description = cleanString(body.description);
    if (description.length < 5 || description.length > 600) {
      throw httpError(400, "Description must be between 5 and 600 characters");
    }
    payload.description = description;
  }

  if (has("price")) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0 || price > 10000) {
      throw httpError(400, "Price must be a valid amount between 0 and 10000");
    }
    payload.price = Math.round((price + Number.EPSILON) * 100) / 100;
  }

  if (has("picture")) {
    const picture = cleanString(body.picture);
    if (!isValidHttpUrl(picture)) {
      throw httpError(400, "Image must be a valid http(s) URL");
    }
    payload.picture = picture;
  }

  if (has("quantity")) {
    const quantity = parsePositiveInteger(body.quantity);
    if (!quantity || quantity > 1000) {
      throw httpError(
        400,
        "Quantity must be a whole number between 1 and 1000"
      );
    }
    payload.quantity = quantity;
  } else if (!partial) {
    payload.quantity = 1;
  }

  if (has("category")) {
    const category = cleanString(body.category);
    if (!MENU_CATEGORIES.includes(category)) {
      throw httpError(
        400,
        `Category must be one of: ${MENU_CATEGORIES.join(", ")}`
      );
    }
    payload.category = category;
  }

  return payload;
};

// @desc    Get all menu items
// @route   GET /api/menus
// @access  Public
const getMenu = asyncHandler(async (req, res) => {
  const menu = await Item.find({}).sort({ category: 1, name: 1 }).lean();
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.json(menu);
});

// @desc    Get menu by category
// @route   GET /api/menus/:category
// @access  Public
const getMenuByCategory = asyncHandler(async (req, res) => {
  const category = cleanString(req.params.category);
  if (!MENU_CATEGORIES.includes(category)) {
    throw httpError(
      400,
      `Category must be one of: ${MENU_CATEGORIES.join(", ")}`
    );
  }

  const menu = await Item.find({ category }).sort({ name: 1 }).lean();
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.json(menu);
});

// @desc    Create menu item
// @route   POST /api/menus
// @access  Private/Admin
const createMenu = asyncHandler(async (req, res) => {
  const payload = validateMenuPayload(req.body);
  const newMenu = await Item.create(payload);
  res.status(201).json(newMenu);
});

// @desc    Update menu item
// @route   PUT /api/menus/:id
// @access  Private/Admin
const updateMenu = asyncHandler(async (req, res) => {
  const menu = await Item.findById(req.params.id);
  if (!menu) {
    throw httpError(404, "Menu item not found");
  }

  const payload = validateMenuPayload(req.body, { partial: true });
  if (!Object.keys(payload).length) {
    throw httpError(400, "No valid menu fields were provided");
  }

  for (const field of MENU_FIELDS) {
    if (payload[field] !== undefined) {
      menu[field] = payload[field];
    }
  }

  const updatedMenu = await menu.save();
  res.json(updatedMenu);
});

// @desc    Delete menu item
// @route   DELETE /api/menus/:id
// @access  Private/Admin
const deleteMenu = asyncHandler(async (req, res) => {
  const menu = await Item.findByIdAndDelete(req.params.id);
  if (!menu) {
    throw httpError(404, "Menu item not found");
  }
  res.json({ message: "Menu item removed" });
});

export { getMenu, getMenuByCategory, updateMenu, deleteMenu, createMenu };
