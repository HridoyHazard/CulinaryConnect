import Stripe from "stripe";
import { v4 as uuidv4 } from "uuid";
import asyncHandler from "../middleware/asyncHandler.js";
import Item from "../models/Items.js";
import Reservation from "../models/Reservation.js";
import Table from "../models/Table.js";
import { calculateReservationTotal } from "../config/pricing.js";
import httpError from "../utils/httpError.js";
import {
  cleanString,
  isValidEmail,
  isValidObjectId,
  parsePositiveInteger,
} from "../utils/validators.js";

let stripeKey;
let stripeClient;

const getStripeClient = () => {
  const configuredKey = process.env.STRIPE_SECRET_KEY;
  if (!configuredKey) {
    throw httpError(
      503,
      "Online payment is not configured yet. Please contact the restaurant."
    );
  }

  if (!stripeClient || stripeKey !== configuredKey) {
    stripeKey = configuredKey;
    const stripeOptions = {};

    if (process.env.STRIPE_API_BASE) {
      const baseUrl = new URL(process.env.STRIPE_API_BASE);
      stripeOptions.host = baseUrl.hostname;
      stripeOptions.port =
        baseUrl.port || (baseUrl.protocol === "https:" ? "443" : "80");
      stripeOptions.protocol = baseUrl.protocol.replace(":", "");
    }

    stripeClient = new Stripe(configuredKey, stripeOptions);
  }

  return stripeClient;
};

const releaseTable = (tableId) =>
  Table.updateOne(
    { _id: tableId, status: "Booked" },
    { $set: { status: "Available" } }
  );

const parseDate = (value, label) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw httpError(400, `${label} is not a valid date`);
  }
  return date;
};

const combineDateAndTime = (dateValue, timeValue, label) => {
  const parsedTime = new Date(timeValue);
  if (!Number.isNaN(parsedTime.getTime()) && typeof timeValue === "string") {
    return parsedTime;
  }

  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(timeValue || ""));
  if (!match) {
    throw httpError(400, `${label} is not a valid time`);
  }

  return new Date(
    Date.UTC(
      dateValue.getUTCFullYear(),
      dateValue.getUTCMonth(),
      dateValue.getUTCDate(),
      Number(match[1]),
      Number(match[2])
    )
  );
};

const buildMenuSnapshots = async (rawItems) => {
  if (rawItems === undefined) return [];
  if (!Array.isArray(rawItems)) {
    throw httpError(400, "Menu items must be provided as a list");
  }
  if (rawItems.length > 50) {
    throw httpError(400, "Too many menu items in a single reservation");
  }

  const requested = new Map();

  for (const entry of rawItems) {
    if (!entry || typeof entry !== "object") {
      throw httpError(400, "One or more menu items are invalid");
    }

    const quantity = parsePositiveInteger(entry.quantity);
    if (!quantity || quantity > 20) {
      throw httpError(400, "Each menu item quantity must be between 1 and 20");
    }

    const rawId = entry.itemId || entry._id;
    const itemId = rawId ? cleanString(String(rawId)) : "";
    const name = cleanString(entry.name);

    if (itemId && !isValidObjectId(itemId)) {
      throw httpError(400, "One or more menu item identifiers are invalid");
    }
    if (!itemId && !name) {
      throw httpError(400, "Each menu item must include an identifier");
    }

    const key = itemId ? `id:${itemId}` : `name:${name.toLowerCase()}`;
    const existing = requested.get(key);
    const nextQuantity = (existing?.quantity || 0) + quantity;

    if (nextQuantity > 20) {
      throw httpError(400, "Each menu item quantity must be between 1 and 20");
    }

    requested.set(key, { itemId: itemId || null, name, quantity: nextQuantity });
  }

  if (!requested.size) return [];

  const ids = [];
  const names = [];
  for (const entry of requested.values()) {
    if (entry.itemId) ids.push(entry.itemId);
    else names.push(entry.name);
  }

  const clauses = [];
  if (ids.length) clauses.push({ _id: { $in: ids } });
  if (names.length) clauses.push({ name: { $in: names } });

  const menuItems = await Item.find({ $or: clauses }).lean();
  const byId = new Map(menuItems.map((item) => [String(item._id), item]));
  const byName = new Map(
    menuItems.map((item) => [item.name.toLowerCase(), item])
  );

  return Array.from(requested.values()).map((entry) => {
    const item = entry.itemId
      ? byId.get(entry.itemId)
      : byName.get(entry.name.toLowerCase());

    if (!item) {
      throw httpError(
        400,
        `"${entry.name || "Selected item"}" is no longer available`
      );
    }

    return {
      itemId: item._id,
      name: item.name,
      quantity: entry.quantity,
      price: item.price,
      picture: item.picture,
    };
  });
};

const findAccessibleReservation = async (id, user) => {
  const reservation = await Reservation.findById(id);
  if (!reservation) {
    throw httpError(404, "Reservation not found");
  }

  const isOwner = String(reservation.userId) === String(user._id);
  if (!isOwner && !user.isAdmin) {
    throw httpError(404, "Reservation not found");
  }

  return reservation;
};

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private/Admin
const getReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({})
    .sort({ createdAt: -1 })
    .lean();
  res.setHeader("Cache-Control", "no-store");
  res.json(reservations);
});

// @desc    Create a reservation and process payment
// @route   POST /api/reservations
// @access  Private
const createReservation = asyncHandler(async (req, res) => {
  const customerName = cleanString(req.body.customer_name);
  const customerEmail = cleanString(req.body.customer_email).toLowerCase();
  const token = req.body.token;

  if (customerName.length < 2 || customerName.length > 80) {
    throw httpError(400, "Customer name must be between 2 and 80 characters");
  }
  if (!isValidEmail(customerEmail)) {
    throw httpError(400, "Please provide a valid customer email");
  }
  if (!token || typeof token.id !== "string" || !token.id.trim()) {
    throw httpError(400, "Payment details are missing or invalid");
  }

  const checkInDate = parseDate(req.body.check_in_date, "Check-in date");
  const checkInDateTime = combineDateAndTime(
    checkInDate,
    req.body.check_in_time,
    "Check-in time"
  );
  const checkOutDateTime = combineDateAndTime(
    checkInDate,
    req.body.check_out_time,
    "Check-out time"
  );

  if (checkOutDateTime <= checkInDateTime) {
    throw httpError(400, "Check-out time must be after check-in time");
  }
  if (checkInDateTime.getTime() < Date.now() - 5 * 60 * 1000) {
    throw httpError(400, "Reservations cannot be made for a time in the past");
  }

  const tableId = cleanString(String(req.body.tableId || ""));
  const tableNo = cleanString(String(req.body.table_no || ""));
  if (tableId && !isValidObjectId(tableId)) {
    throw httpError(400, "Invalid table identifier");
  }
  if (!tableId && !tableNo) {
    throw httpError(400, "Please select a table");
  }

  const menuSnapshots = await buildMenuSnapshots(req.body.itemsMenu);
  const pricing = calculateReservationTotal(menuSnapshots);
  const stripe = getStripeClient();

  const tableQuery = tableId ? { _id: tableId } : { table_no: tableNo };
  const table = await Table.findOne(tableQuery);
  if (!table) {
    throw httpError(404, "Selected table was not found");
  }

  const lockedTable = await Table.findOneAndUpdate(
    { _id: table._id, status: "Available" },
    { $set: { status: "Booked" } },
    { new: true }
  );
  if (!lockedTable) {
    throw httpError(409, "That table has just been booked. Please choose another.");
  }

  let payment;
  try {
    const customer = await stripe.customers.create({
      email: customerEmail,
      name: customerName,
      source: token.id,
      metadata: { userId: String(req.user._id) },
    });

    payment = await stripe.charges.create(
      {
        amount: Math.round(pricing.totalAmount * 100),
        customer: customer.id,
        currency: "usd",
        receipt_email: customerEmail,
        description: `Culinary Connect reservation - Table ${table.table_no}`,
        metadata: {
          userId: String(req.user._id),
          tableNo: table.table_no,
        },
      },
      { idempotencyKey: uuidv4() }
    );
  } catch (error) {
    await releaseTable(table._id);
    console.error("Stripe payment failed:", error.message);

    if (error.type === "StripeCardError") {
      throw httpError(402, error.message);
    }
    throw httpError(
      502,
      "Payment could not be processed. Please try again or use another card."
    );
  }

  if (!payment || payment.status !== "succeeded") {
    await releaseTable(table._id);
    throw httpError(402, "Payment was not completed");
  }

  try {
    const reservation = await Reservation.create({
      userId: req.user._id,
      customer_name: customerName,
      customer_email: customerEmail,
      check_in_date: checkInDate,
      check_in_time: checkInDateTime.toISOString(),
      check_out_time: checkOutDateTime.toISOString(),
      capacity: lockedTable.seating_capacity,
      table_no: lockedTable.table_no,
      itemsMenu: menuSnapshots,
      tableFee: pricing.tableFee,
      menuSubtotal: pricing.menuSubtotal,
      taxAmount: pricing.taxAmount,
      totalAmount: pricing.totalAmount,
      paymentId: payment.id,
      paymentStatus: payment.status,
      status: "Confirmed",
    });

    res.status(201).json(reservation);
  } catch (error) {
    await releaseTable(table._id);

    try {
      await stripe.refunds.create(
        { charge: payment.id },
        { idempotencyKey: `refund-${payment.id}` }
      );
    } catch (refundError) {
      console.error(
        `Automatic refund failed for payment ${payment.id}:`,
        refundError.message
      );
    }

    throw error;
  }
});

// @desc    Get reservation by ID
// @route   GET /api/reservations/:id
// @access  Private (owner or admin)
const getReservationById = asyncHandler(async (req, res) => {
  const reservation = await findAccessibleReservation(
    req.params.id,
    req.user
  );
  res.setHeader("Cache-Control", "no-store");
  res.json(reservation);
});

// @desc    Get reservations for a user
// @route   GET /api/reservations/user/:userId
// @access  Private (owner or admin)
const getReservationsByUserId = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!isValidObjectId(userId)) {
    throw httpError(400, "Invalid user identifier");
  }
  if (String(req.user._id) !== userId && !req.user.isAdmin) {
    throw httpError(403, "You can only view your own reservations");
  }

  const reservations = await Reservation.find({ userId })
    .sort({ createdAt: -1 })
    .lean();
  res.setHeader("Cache-Control", "no-store");
  res.json(reservations);
});

// @desc    Update reservation details
// @route   PUT /api/reservations/:id
// @access  Private/Admin
const updateReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    throw httpError(404, "Reservation not found");
  }

  if (req.body.customer_name !== undefined) {
    const name = cleanString(req.body.customer_name);
    if (name.length < 2 || name.length > 80) {
      throw httpError(400, "Customer name must be between 2 and 80 characters");
    }
    reservation.customer_name = name;
  }

  if (req.body.customer_email !== undefined) {
    const email = cleanString(req.body.customer_email).toLowerCase();
    if (!isValidEmail(email)) {
      throw httpError(400, "Please provide a valid customer email");
    }
    reservation.customer_email = email;
  }

  let releaseTableAfterSave = false;
  let lockedTableForReactivation = false;

  if (req.body.status !== undefined) {
    if (!["Confirmed", "Cancelled"].includes(req.body.status)) {
      throw httpError(400, "Status must be Confirmed or Cancelled");
    }

    if (req.body.status === "Cancelled" && reservation.status !== "Cancelled") {
      reservation.status = "Cancelled";
      releaseTableAfterSave = true;
    } else if (
      req.body.status === "Confirmed" &&
      reservation.status === "Cancelled"
    ) {
      const table = await Table.findOneAndUpdate(
        { table_no: reservation.table_no, status: "Available" },
        { $set: { status: "Booked" } },
        { new: true }
      );
      if (!table) {
        throw httpError(409, "That table is no longer available");
      }
      lockedTableForReactivation = true;
      reservation.status = "Confirmed";
    }
  }

  let updatedReservation;
  try {
    updatedReservation = await reservation.save();
  } catch (error) {
    if (lockedTableForReactivation) {
      await Table.updateOne(
        { table_no: reservation.table_no, status: "Booked" },
        { $set: { status: "Available" } }
      );
    }
    throw error;
  }

  if (releaseTableAfterSave) {
    await Table.updateOne(
      { table_no: reservation.table_no, status: "Booked" },
      { $set: { status: "Available" } }
    );
  }

  res.json(updatedReservation);
});

// @desc    Cancel reservation
// @route   PUT /api/reservations/cancel/:id
// @access  Private (owner or admin)
const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await findAccessibleReservation(
    req.params.id,
    req.user
  );

  if (reservation.status === "Cancelled") {
    throw httpError(409, "This reservation is already cancelled");
  }

  reservation.status = "Cancelled";
  await reservation.save();

  const updatedTable = await Table.findOneAndUpdate(
    { table_no: reservation.table_no },
    { $set: { status: "Available" } },
    { new: true }
  );

  res.json({
    message: "Reservation cancelled and table released",
    reservation,
    table: updatedTable,
  });
});

// @desc    Delete reservation
// @route   DELETE /api/reservations/:id
// @access  Private/Admin
const deleteReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    throw httpError(404, "Reservation not found");
  }

  if (reservation.status === "Confirmed") {
    await Table.updateOne(
      { table_no: reservation.table_no, status: "Booked" },
      { $set: { status: "Available" } }
    );
  }

  await reservation.deleteOne();
  res.json({ message: "Reservation removed" });
});

export {
  getReservations,
  createReservation,
  cancelReservation,
  deleteReservation,
  updateReservation,
  getReservationById,
  getReservationsByUserId,
};
