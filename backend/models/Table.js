import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
  {
    table_no: {
      type: String,
      required: [true, "Table number is required"],
      trim: true,
      unique: true,
      maxlength: [20, "Table number cannot exceed 20 characters"],
    },
    seating_capacity: {
      type: Number,
      required: [true, "Seating capacity is required"],
      min: [1, "Seating capacity must be at least 1"],
      max: [50, "Seating capacity cannot exceed 50"],
      validate: {
        validator: Number.isInteger,
        message: "Seating capacity must be a whole number",
      },
    },
    status: {
      type: String,
      enum: ["Available", "Booked"],
      default: "Available",
    },
    picture: {
      type: String,
      required: [true, "Table image is required"],
      trim: true,
    },
  },
  { timestamps: true }
);

tableSchema.index({ status: 1, seating_capacity: 1 });

const Table = mongoose.model("Table", tableSchema);

export default Table;
