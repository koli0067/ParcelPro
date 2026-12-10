import crypto from "node:crypto";
import { Types } from "mongoose";
import { BRANCH_STATUSES, USER_ROLES } from "../../constants/auth";
import { ERROR_CODES } from "../../constants/errorCodes";
import AppError from "../../utils/AppError";
import { assertParcelAccess } from "../auth/session";
import { Branch } from "../branch/branch.model";
import type { AuthenticatedUser } from "../user/user.interface";
import type { CreateParcelInput, ParcelStatus } from "./parcel.interface";
import { Parcel } from "./parcel.model";

const allowedTransitions: Record<ParcelStatus, readonly ParcelStatus[]> = {
  pending: ["picked_up", "failed", "cancelled"],
  picked_up: ["in_transit", "failed"],
  in_transit: ["out_for_delivery", "failed"],
  out_for_delivery: ["delivered", "failed", "in_transit"],
  delivered: [],
  failed: ["in_transit"],
  cancelled: [],
};

const generateTrackingId = () => {
  const randomPart = crypto.randomBytes(8).toString("hex").toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `PP-${datePart}-${randomPart}`;
};

const calculateDeliveryFee = (
  originDistrict: string,
  destinationDistrict: string,
  weightKg: number,
) => {
  const isSameDistrict =
    originDistrict.trim().toLowerCase() ===
    destinationDistrict.trim().toLowerCase();
  const baseFee = isSameDistrict ? 60 : 120;
  const extraWeight = Math.max(0, Math.ceil(weightKg) - 1);
  return baseFee + extraWeight * 20;
};

const createParcel = async (
  user: AuthenticatedUser,
  payload: CreateParcelInput,
) => {
  if (
    !Types.ObjectId.isValid(payload.originBranch) ||
    !Types.ObjectId.isValid(payload.destinationBranch)
  ) {
    throw new AppError(
      400,
      "Origin and destination must be valid branch IDs",
      ERROR_CODES.VALIDATION_ERROR,
    );
  }

  const [origin, destination] = await Promise.all([
    Branch.findById(payload.originBranch),
    Branch.findById(payload.destinationBranch),
  ]);

  if (!origin || !destination) {
    throw new AppError(
      404,
      "Origin or destination branch was not found",
      ERROR_CODES.RESOURCE_NOT_FOUND,
    );
  }
  if (
    origin.status !== BRANCH_STATUSES.ACTIVE ||
    destination.status !== BRANCH_STATUSES.ACTIVE
  ) {
    throw new AppError(
      409,
      "Origin and destination branches must be active",
      ERROR_CODES.BRANCH_INACTIVE,
    );
  }

  const deliveryFee = calculateDeliveryFee(
    origin.district,
    destination.district,
    payload.weightKg,
  );
  const parcel = await Parcel.create({
    senderId: user.id,
    senderName: payload.senderName,
    senderPhone: payload.senderPhone,
    receiverName: payload.receiverName,
    receiverPhone: payload.receiverPhone,
    receiverAddress: payload.receiverAddress,
    originBranch: new Types.ObjectId(payload.originBranch),
    destinationBranch: new Types.ObjectId(payload.destinationBranch),
    parcelType: payload.parcelType,
    weightKg: payload.weightKg,
    note: payload.note,
    deliveryFee,
    codAmount: payload.codAmount ?? 0,
    paymentMethod: payload.paymentMethod ?? "cod",
    status: "pending",
    paymentStatus: "pending",
    trackingId: generateTrackingId(),
    timeline: [
      {
        status: "pending",
        note: "Parcel booking created",
        updatedBy: user.id,
        updatedAt: new Date(),
      },
    ],
  });

  return parcel;
};

const getAllParcels = async (user: AuthenticatedUser) => {
  const query =
    user.role === USER_ROLES.ADMIN
      ? {}
      : user.role === USER_ROLES.OPERATOR
        ? {
            $or: [
              { originBranch: user.branchId },
              { destinationBranch: user.branchId },
            ],
          }
        : { senderId: user.id };

  return Parcel.find(query)
    .populate("originBranch", "name branchCode district")
    .populate("destinationBranch", "name branchCode district")
    .sort({ createdAt: -1 });
};

const trackParcelByCode = async (trackingId: string) => {
  const parcel = await Parcel.findOne({
    trackingId: trackingId.trim().toUpperCase(),
  })
    .select(
      "trackingId status originBranch destinationBranch timeline createdAt updatedAt",
    )
    .populate("originBranch", "name branchCode district area")
    .populate("destinationBranch", "name branchCode district area");

  if (!parcel) {
    throw new AppError(
      404,
      "Parcel not found with this tracking ID",
      ERROR_CODES.PARCEL_NOT_FOUND,
    );
  }

  return {
    trackingId: parcel.trackingId,
    status: parcel.status,
    originBranch: parcel.originBranch,
    destinationBranch: parcel.destinationBranch,
    timeline: parcel.timeline.map(({ status, updatedAt }) => ({
      status,
      updatedAt,
    })),
    createdAt: parcel.createdAt,
    updatedAt: parcel.updatedAt,
  };
};

const updateParcelStatus = async (
  parcelId: string,
  status: ParcelStatus,
  note: string | undefined,
  user: AuthenticatedUser,
) => {
  if (!Types.ObjectId.isValid(parcelId)) {
    throw new AppError(400, "Invalid parcel ID", ERROR_CODES.VALIDATION_ERROR);
  }

  const parcel = await Parcel.findById(parcelId);
  if (!parcel) {
    throw new AppError(404, "Parcel not found", ERROR_CODES.PARCEL_NOT_FOUND);
  }

  assertParcelAccess(user, {
    customerId: parcel.senderId,
    originBranchId: parcel.originBranch.toString(),
    destinationBranchId: parcel.destinationBranch.toString(),
  });

  if (user.role === USER_ROLES.CUSTOMER && status !== "cancelled") {
    throw new AppError(
      403,
      "Customers can only cancel pending parcels",
      ERROR_CODES.AUTH_FORBIDDEN,
    );
  }

  if (!allowedTransitions[parcel.status].includes(status)) {
    throw new AppError(
      409,
      `Parcel cannot move from ${parcel.status} to ${status}`,
      ERROR_CODES.INVALID_TRANSITION,
    );
  }

  parcel.status = status;
  if (status === "delivered" && parcel.paymentMethod === "cod") {
    parcel.paymentStatus = "collected";
  }

  parcel.timeline.push({
    status,
    note: note || `Status updated to ${status}`,
    updatedBy: user.id,
    updatedAt: new Date(),
  });

  await parcel.save();
  return parcel;
};

export const ParcelService = {
  createParcel,
  getAllParcels,
  trackParcelByCode,
  updateParcelStatus,
};
