import express from "express";
import {
  getReservations,
  createReservation,
  updateReservation,
  getReservationById,
  cancelReservation,
  deleteReservation,
  getReservationsByUserId,
} from "../controller/reservationController.js";

import { protect, admin } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/security.js";

const router = express.Router();
const reservationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many reservation attempts. Please wait and try again.",
});

router.route("/").get(protect, admin, getReservations);
router.route("/").post(protect, reservationLimiter, createReservation);
router.route("/cancel/:id").put(protect, cancelReservation);
router.route("/user/:userId").get(protect, getReservationsByUserId);
router.route("/:id").get(protect, getReservationById);
router.route("/:id").put(protect, admin, updateReservation);
router.route("/:id").delete(protect, admin, deleteReservation);

export default router;
