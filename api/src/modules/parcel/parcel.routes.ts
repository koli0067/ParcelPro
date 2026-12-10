import express from "express";
import { z } from "zod";
import { USER_ROLES } from "../../constants/auth";
import validateRequest from "../../middlewares/validateRequest";
import { authenticate, authorizeRoles } from "../auth/session";
import { ParcelController } from "./parcel.controller";
import { PARCEL_STATUSES } from "./parcel.interface";

const router = express.Router();

// পাবলিক ট্র্যাকিং (লগইন ছাড়াই ট্র্যাকিং আইডি দিয়ে দেখা যাবে)
router.get(
  "/track/:trackingId",
  validateRequest(
    z.object({ trackingId: z.string().trim().min(1).max(40) }),
    "params",
  ),
  ParcelController.trackParcel,
);

// রোল অনুযায়ী পার্সেল লিস্ট (Admin = সব, Operator = নিজ ব্রাঞ্চ, Customer = নিজের বুকিং)
router.get("/", authenticate, ParcelController.getAllParcels);

// কাস্টমার নতুন পার্সেল বুক করবে
router.post(
  "/",
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER, USER_ROLES.ADMIN),
  validateRequest(
    z
      .object({
        senderName: z.string().trim().min(1).max(100),
        senderPhone: z.string().trim().min(1).max(30),
        receiverName: z.string().trim().min(1).max(100),
        receiverPhone: z.string().trim().min(1).max(30),
        receiverAddress: z.string().trim().min(1).max(250),
        originBranch: z.string().regex(/^[a-f\d]{24}$/i),
        destinationBranch: z.string().regex(/^[a-f\d]{24}$/i),
        parcelType: z
          .enum(["document", "box", "fragile", "electronics", "other"])
          .optional(),
        weightKg: z.coerce.number().min(0.1).max(100),
        note: z.string().trim().max(300).optional(),
        codAmount: z.coerce.number().min(0).optional(),
        paymentMethod: z.enum(["online", "cod"]).optional(),
      })
      .strict(),
  ),
  ParcelController.createParcel,
);

// পার্সেল স্ট্যাটাস আপডেট (Operator/Admin আপডেট করবে, Customer শুধু pending ক্যান্সেল করতে পারবে)
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles(USER_ROLES.CUSTOMER, USER_ROLES.OPERATOR, USER_ROLES.ADMIN),
  validateRequest(
    z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }),
    "params",
  ),
  validateRequest(
    z
      .object({
        status: z.enum(PARCEL_STATUSES),
        note: z.string().trim().max(250).optional(),
      })
      .strict(),
  ),
  ParcelController.updateParcelStatus,
);

export const ParcelRoutes = router;
