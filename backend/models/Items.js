import mongoose from "mongoose";

export const MENU_CATEGORIES = [
  "Breakfast",
  "Appetizers",
  "Entrees",
  "Salads",
  "Pasta",
  "Desserts",
  "Beverages",
];

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      maxlength: [100, "Item name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [600, "Description cannot exceed 600 characters"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    picture: {
      type: String,
      required: [true, "Image is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, "Quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: MENU_CATEGORIES,
        message: "Please select a valid menu category",
      },
    },
  },
  { timestamps: true }
);

itemSchema.index({ category: 1, name: 1 });

const Item = mongoose.model("Item", itemSchema);
export default Item;
