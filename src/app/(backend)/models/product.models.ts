import mongoose from "mongoose";

interface IProducts {
  _id: mongoose.Types.ObjectId;
  name: string;
  category: mongoose.Types.ObjectId;
  price: number;
  unit: string;
  image: string;

  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema = new mongoose.Schema<IProducts>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    unit: {
      type: String,
      required: true,
      enum: ["kg", "g", "liter", "ml", "piece", "pack"],
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);

export const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);
