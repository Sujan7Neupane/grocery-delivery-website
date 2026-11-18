import mongoose from "mongoose";

export interface IUser {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  mobileNum?: string;
  role: "USER" | "DELIVERYGUY" | "ADMIN";
  image?: string;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  socketId: string | null;
  isOnline: Boolean;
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
    location: {
      type: { type: String, enum: ["Point"], default: "Point" }, //point points to certain area and gives the location of nearby
      coordinates: {
        type: [Number],
        default: undefined,
      },
    },
    socketId: {
      type: String,
      default: null,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

userSchema.index({ location: "2dsphere" });

export const User = mongoose.models.User || mongoose.model("User", userSchema);
