import mongoose from "mongoose";
import "./order.models";

interface IDeliveryAssignment {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  notifiedDeliveryPersons: mongoose.Types.ObjectId[];
  assignedTo: mongoose.Types.ObjectId | null;
  assignmentStatus: "broadcasted" | "assigned" | "completed";
  acceptedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const deliveryAssignmentSchema = new mongoose.Schema<IDeliveryAssignment>(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    notifiedDeliveryPersons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignmentStatus: {
      type: String,
      enum: ["broadcasted", "assigned", "completed"],
      default: "broadcasted",
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const DeliveryAssignment =
  mongoose.models.DeliveryAssignment ||
  mongoose.model<IDeliveryAssignment>(
    "DeliveryAssignment",
    deliveryAssignmentSchema,
  );

export default DeliveryAssignment;
