import asyncHandler from "../middleware/asyncHandler.js";
import User from "../models/User.js";
import Reservation from "../models/Reservation.js";
import Table from "../models/Table.js";
import httpError from "../utils/httpError.js";
import { cleanString, isValidEmail } from "../utils/validators.js";
import {
  generateToken,
  clearAuthCookie,
} from "../utils/generateToken.js";

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isAdmin: Boolean(user.isAdmin),
});

const validatePassword = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    throw httpError(400, "Password must be at least 8 characters");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw httpError(400, "Password cannot exceed 72 characters");
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({})
    .select("name email isAdmin createdAt")
    .sort({ createdAt: -1 })
    .lean();
  res.json(users);
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const { password } = req.body;

  if (name.length < 2 || name.length > 80) {
    throw httpError(400, "Name must be between 2 and 80 characters");
  }
  if (!isValidEmail(email)) {
    throw httpError(400, "Please provide a valid email address");
  }
  validatePassword(password);

  const userExists = await User.exists({ email });
  if (userExists) {
    throw httpError(409, "An account with that email already exists");
  }

  const user = await User.create({ name, email, password });

  res.status(201).json(publicUser(user));
});

// @desc    Auth user & get token
// @route   POST /api/users/auth
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const email = cleanString(req.body.email).toLowerCase();
  const { password } = req.body;

  if (!email || typeof password !== "string" || !password) {
    throw httpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");
  const isMatch = user ? await user.matchPassword(password) : false;

  if (!user || !isMatch) {
    throw httpError(401, "Invalid email or password");
  }

  generateToken(res, user._id);
  res.json({ user: publicUser(user) });
});

// @desc    Logout Users
// @route   POST /api/users/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// @desc    Get current user's profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  res.json(publicUser(req.user));
});

// @desc    Get users By Id
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "name email isAdmin createdAt"
  );
  if (user) {
    res.json(user);
  } else {
    throw httpError(404, "User not found");
  }
});

// @desc    Delete users By Id
// @route   Delete /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    throw httpError(400, "You cannot delete your own account");
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw httpError(404, "User not found");
  }

  if (user.isAdmin) {
    const adminCount = await User.countDocuments({ isAdmin: true });
    if (adminCount <= 1) {
      throw httpError(400, "The last administrator cannot be deleted");
    }
  }

  const activeReservations = await Reservation.find({
    userId: user._id,
    status: "Confirmed",
  })
    .select("table_no")
    .lean();

  if (activeReservations.length) {
    const tableNumbers = activeReservations.map(
      (reservation) => reservation.table_no
    );
    await Reservation.updateMany(
      { userId: user._id, status: "Confirmed" },
      { $set: { status: "Cancelled" } }
    );
    await Table.updateMany(
      { table_no: { $in: tableNumbers }, status: "Booked" },
      { $set: { status: "Available" } }
    );
  }

  await user.deleteOne();
  res.json({ message: "User removed" });
});

// @desc    Update users By Id
// @route   PUT /api/users/profile
// @access  Private
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!user) {
    throw httpError(404, "User not found");
  }

  if (req.body.name !== undefined) {
    const name = cleanString(req.body.name);
    if (name.length < 2 || name.length > 80) {
      throw httpError(400, "Name must be between 2 and 80 characters");
    }
    user.name = name;
  }

  if (req.body.email !== undefined) {
    const email = cleanString(req.body.email).toLowerCase();
    if (!isValidEmail(email)) {
      throw httpError(400, "Please provide a valid email address");
    }
    if (email !== user.email) {
      const emailInUse = await User.exists({
        email,
        _id: { $ne: user._id },
      });
      if (emailInUse) {
        throw httpError(409, "An account with that email already exists");
      }
      user.email = email;
    }
  }

  if (req.body.password) {
    validatePassword(req.body.password);
    user.password = req.body.password;
  }

  // Authorization fields such as isAdmin are intentionally never accepted here.
  const updatedUser = await user.save();
  res.json({ user: publicUser(updatedUser) });
});

export {
  getUsers,
  registerUser,
  loginUser,
  getUserById,
  deleteUser,
  updateUser,
  logoutUser,
  getProfile,
};
