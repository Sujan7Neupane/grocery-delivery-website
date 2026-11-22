import mongoose from "mongoose";

interface IOrder {
  _id?: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  cartItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    price: number;
    unit: string;
    image: string;
    quantity: number;
  }[];

  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  paymentMethod: "cod" | "esewa";

  shippingAddress: {
    fullname: string;
    fullAddress: string;
    city: string;
    state: string;
    pincode: string;
    mobileNum: string;
    latitude: number;
    longitude: number;
  };

  transactionUuid?: string | null;

  orderStatus:
    | "pending"
    | "processing"
    | "out for delivery"
    | "delivered"
    | "cancelled";

  assignment?: mongoose.Types.ObjectId;
  assignedDeliveryPerson?: mongoose.Types.ObjectId;

  deliveryOtp: string | null;
  verifyOtp: Boolean;
  deliveredAt: Date;

  createdAt?: Date;
  updatedAt: Date;
}

const orderSchema = new mongoose.Schema<IOrder>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    cartItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        unit: {
          type: String,
          required: true,
        },
        image: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["cod", "esewa"],
      required: true,
    },

    shippingAddress: {
      fullname: {
        type: String,
        required: true,
      },
      fullAddress: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      pincode: {
        type: String,
        required: true,
      },
      mobileNum: {
        type: String,
        required: true,
      },
      latitude: {
        type: Number,
        required: true,
      },
      longitude: {
        type: Number,
        required: true,
      },
    },

    orderStatus: {
      type: String,
      enum: [
        "pending",
        "processing",
        "out for delivery",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },

    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryAssignment",
      default: null,
    },

    assignedDeliveryPerson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    transactionUuid: {
      type: String,
      default: null,
    },

    deliveryOtp: {
      type: String,
      default: null,
    },
    verifyOtp: {
      type: Boolean,
      default: false,
    },
    deliveredAt: { type: Date },
  },
  { timestamps: true },
);

export const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema);
