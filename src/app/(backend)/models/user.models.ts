import mongoose from "mongoose";

interface IUser {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  mobileNum?: string;
  role: "USER" | "DELIVERYGUY" | "ADMIN";
  image?: string;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
      trim: true,
    },
    password: {
      type: String,
      required: false,
    },
    mobileNum: {
      type: String,
    },
    role: {
      type: String,
      enum: ["USER", "DELIVERYGUY", "ADMIN"],
      default: "USER",
    },
    image: {
      type: String,
    },
  },
  { timestamps: true },
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
