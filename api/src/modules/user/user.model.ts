import mongoose, { Schema } from "mongoose";
import { USER_ROLES, USER_STATUSES } from "../../constants/auth";
import type { IUser } from "./user.interface";

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    emailVerified: { type: Boolean, default: false },
    phone: { type: String },
    image: { type: String },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.CUSTOMER,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUSES),
      default: USER_STATUSES.ACTIVE,
      required: true,
    },
    branchId: {
      type: String,
      required(this: IUser) {
        return this.role === USER_ROLES.OPERATOR;
      },
    },
  },
  { timestamps: true, collection: "user", strict: false },
);

userSchema.index({ role: 1, status: 1 });
userSchema.index({ branchId: 1 });

export const User =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema, "user");
