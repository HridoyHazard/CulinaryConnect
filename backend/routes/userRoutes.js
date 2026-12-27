import express from "express";
import {
  getUsers,
  registerUser,
  loginUser,
  getUserById,
  deleteUser,
  updateUser,
  logoutUser,
  getProfile,
} from "../controller/userController.js";
import { protect, admin } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/security.js";

const router = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many sign-in attempts. Please wait a few minutes and try again.",
});

router.route("/").post(authLimiter, registerUser).get(protect, admin, getUsers);
router
  .route("/profile")
  .get(protect, getProfile)
  .put(protect, updateUser);
router.route("/:id").get(protect, admin, getUserById);
router.route("/:id").delete(protect, admin, deleteUser);
router.post("/auth", authLimiter, loginUser);
router.post("/logout", logoutUser);

export default router;
