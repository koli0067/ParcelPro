import type { Types } from "mongoose";

export const PARCEL_STATUSES = [
  "pending",
  "picked_up",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "failed",
  "cancelled",
] as const;

export type ParcelStatus = (typeof PARCEL_STATUSES)[number];
export type PaymentMethod = "online" | "cod";
export type PaymentStatus = "pending" | "paid" | "collected" | "failed";
export type ParcelType =
  | "document"
  | "box"
  | "fragile"
  | "electronics"
  | "other";

export interface CreateParcelInput {
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  originBranch: string;
  destinationBranch: string;
  parcelType?: ParcelType;
  weightKg: number;
  note?: string;
  codAmount?: number;
  paymentMethod?: PaymentMethod;
}

export interface IParcelTimeline {
  status: ParcelStatus;
  note?: string;
  updatedBy?: string;
  updatedAt: Date;
}

export interface IParcel {
  trackingId: string;
  senderId: string;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  originBranch: Types.ObjectId;
  destinationBranch: Types.ObjectId;
  parcelType: ParcelType;
  weightKg: number;
  note?: string;
  deliveryFee: number;
  codAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: ParcelStatus;
  timeline: IParcelTimeline[];
  createdAt?: Date;
  updatedAt?: Date;
}
