import asyncHandler from "../middleware/asyncHandler.js";
import Table from "../models/Table.js";
import httpError from "../utils/httpError.js";
import {
  cleanString,
  isValidHttpUrl,
  parsePositiveInteger,
} from "../utils/validators.js";

const TABLE_STATUSES = ["Available", "Booked"];

const validateTablePayload = (body, { partial = false } = {}) => {
  const payload = {};
  const has = (field) => body[field] !== undefined;

  if (!partial) {
    if (!has("table_no")) throw httpError(400, "Table number is required");
    if (!has("seating_capacity")) {
      throw httpError(400, "Seating capacity is required");
    }
    if (!has("picture")) throw httpError(400, "Table image is required");
  }

  if (has("table_no")) {
    const tableNo = cleanString(String(body.table_no));
    if (!tableNo || tableNo.length > 20) {
      throw httpError(400, "Table number must be between 1 and 20 characters");
    }
    payload.table_no = tableNo;
  }

  if (has("seating_capacity")) {
    const capacity = parsePositiveInteger(body.seating_capacity);
    if (!capacity || capacity > 50) {
      throw httpError(
        400,
        "Seating capacity must be a whole number between 1 and 50"
      );
    }
    payload.seating_capacity = capacity;
  }

  if (has("status")) {
    const status = cleanString(body.status);
    if (!TABLE_STATUSES.includes(status)) {
      throw httpError(400, "Status must be either Available or Booked");
    }
    payload.status = status;
  } else if (!partial) {
    payload.status = "Available";
  }

  if (has("picture")) {
    const picture = cleanString(body.picture);
    if (!isValidHttpUrl(picture)) {
      throw httpError(400, "Image must be a valid http(s) URL");
    }
    payload.picture = picture;
  }

  return payload;
};

// @desc    Get all tables
// @route   GET /api/tables
// @access  Public
const getTables = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && TABLE_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const tables = await Table.find(filter).sort({ table_no: 1 }).lean();
  res.setHeader("Cache-Control", "no-store");
  res.json(tables);
});

// @desc    Create a new table
// @route   POST /api/tables
// @access  Private/Admin
const createTable = asyncHandler(async (req, res) => {
  const payload = validateTablePayload(req.body);
  const newTable = await Table.create(payload);
  res.status(201).json(newTable);
});

// @desc    Get single table
// @route   GET /api/tables/:id
// @access  Public
const getTableById = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id).lean();
  if (!table) {
    throw httpError(404, "Table not found");
  }
  res.setHeader("Cache-Control", "no-store");
  res.json(table);
});

// @desc    Delete single table
// @route   DELETE /api/tables/:id
// @access  Private/Admin
const deleteTable = asyncHandler(async (req, res) => {
  const table = await Table.findByIdAndDelete(req.params.id);
  if (!table) {
    throw httpError(404, "Table not found");
  }
  res.json({ message: "Table removed" });
});

// @desc    Update single table
// @route   PUT /api/tables/:id
// @access  Private/Admin
const updateTable = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id);
  if (!table) {
    throw httpError(404, "Table not found");
  }

  const payload = validateTablePayload(req.body, { partial: true });
  if (!Object.keys(payload).length) {
    throw httpError(400, "No valid table fields were provided");
  }

  Object.assign(table, payload);
  const updatedTable = await table.save();
  res.json(updatedTable);
});

export { getTables, createTable, getTableById, deleteTable, updateTable };
