const mongoose = require("mongoose");
const { Schema } = mongoose;

// 🔥 STATUS HISTORY SUB SCHEMA
const statusHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: [
        "pending",
        "assigned",
        "picked_up",
        "in_transit",
        "delivered",
        "failed",
        "cancelled",
      ],
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "userList",
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const parcelSchema = new Schema(
  {
    // 1️⃣ Sender
    senderName: { type: String, required: true },
    senderEmail: { type: String, required: true },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "userList",
      required: true,
    },

    // 2️⃣ Recipient
    recipientName: { type: String, required: true },
    recipientPhone: { type: String, required: true },
    recipientAddress: { type: String, required: true },

    // 3️⃣ Parcel
    parcelWeight: { type: Number, required: true },
    parcelType: { type: String, required: true },

    // 4️⃣ Calculated
    deliveryCharge: { type: Number, required: true },
    trackingId: { type: String, unique: true },

    // 5️⃣ Status
    status: {
      type: String,
      enum: [
        "pending",
        "assigned",
        "picked_up",
        "in_transit",
        "delivered",
        "failed",
        "cancelled",
      ],
      default: "pending",
    },

    // 🔥 NEW
    statusHistory: [statusHistorySchema],

    // 6️⃣ Assignment
    deliveryManId: {
      type: Schema.Types.ObjectId,
      ref: "userList",
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "userList",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Parcel", parcelSchema);
