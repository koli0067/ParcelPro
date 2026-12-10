import { model, Schema } from "mongoose";
import { type IParcel, PARCEL_STATUSES } from "./parcel.interface";

const parcelTimelineSchema = new Schema(
  {
    status: {
      type: String,
      enum: PARCEL_STATUSES,
      required: true,
    },
    note: { type: String, trim: true },
    updatedBy: { type: String },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const parcelSchema = new Schema<IParcel>(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    senderId: { type: String, required: true, index: true },
    senderName: { type: String, required: true, trim: true },
    senderPhone: { type: String, required: true, trim: true },
    receiverName: { type: String, required: true, trim: true },
    receiverPhone: { type: String, required: true, trim: true },
    receiverAddress: { type: String, required: true, trim: true },
    originBranch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    destinationBranch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    parcelType: {
      type: String,
      enum: ["document", "box", "fragile", "electronics", "other"],
      default: "box",
    },
    weightKg: { type: Number, required: true, min: 0.1 },
    note: { type: String, trim: true },
    deliveryFee: { type: Number, required: true, min: 0 },
    codAmount: { type: Number, default: 0, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["online", "cod"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "collected", "failed"],
      default: "pending",
    },
    status: {
      type: String,
      enum: PARCEL_STATUSES,
      default: "pending",
    },
    timeline: {
      type: [parcelTimelineSchema],
      default: [],
    },
  },
  { timestamps: true },
);

parcelSchema.index({ status: 1, createdAt: -1 });

export const Parcel = model<IParcel>("Parcel", parcelSchema);
