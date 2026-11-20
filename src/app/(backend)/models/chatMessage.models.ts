import mongoose from "mongoose";

export interface IChatMessage {
  _id?: mongoose.Types.ObjectId;
  roomId: mongoose.Types.ObjectId;
  text: string;
  senderId: mongoose.Types.ObjectId;
  time: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const chatMessageSchema = new mongoose.Schema<IChatMessage>(
  {
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
    text: {
      type: String,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    time: Date,
  },
  { timestamps: true },
);

export const ChatMessage =
  mongoose.models.ChatMessage ||
  mongoose.model("ChatMessage", chatMessageSchema);
