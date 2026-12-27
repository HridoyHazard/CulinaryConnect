import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    customer_name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
      maxlength: [80, "Customer name cannot exceed 80 characters"],
    },
    customer_email: {
      type: String,
      required: [true, "Customer email is required"],
      trim: true,
      lowercase: true,
    },
    check_in_date: {
      type: Date,
      required: [true, "Check-in date is required"],
    },
    check_in_time: {
      type: String,
      required: [true, "Check-in time is required"],
    },
    check_out_time: {
      type: String,
      required: [true, "Check-out time is required"],
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount cannot be negative"],
    },
    tableFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    menuSubtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: 1,
    },
    paymentId: {
      type: String,
      required: [true, "Payment reference is required"],
    },
    paymentStatus: {
      type: String,
      enum: ["succeeded", "pending", "failed", "refunded"],
      default: "pending",
    },
    table_no: {
      type: String,
      required: [true, "Table number is required"],
    },
    itemsMenu: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Item",
        },
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
        picture: {
          type: String,
          required: true,
        },
      },
    ],
    status: {
      type: String,
      enum: ["Confirmed", "Cancelled"],
      default: "Confirmed",
    },
  },
  { timestamps: true }
);

reservationSchema.index({ userId: 1, createdAt: -1 });
reservationSchema.index({ table_no: 1, status: 1 });

const Reservation = mongoose.model("Reservation", reservationSchema);

export default Reservation;
