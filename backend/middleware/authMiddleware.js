import jwt from "jsonwebtoken";
import asyncHandler from "./asyncHandler.js";
import User from "../models/User.js";

const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    res.status(401);
    throw new Error("Not authorized. Please sign in.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error("Session expired. Please sign in again.");
  }

  const user = await User.findById(decoded.userId);

  if (!user) {
    res.status(401);
    throw new Error("Not authorized. Account no longer exists.");
  }

  req.user = user;
  next();
});

const admin = (req, res, next) => {
  if (!req.user?.isAdmin) {
    res.status(403);
    throw new Error("Administrator access is required.");
  }

  next();
};

export { protect, admin };
