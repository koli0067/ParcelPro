import type { Types } from "mongoose";
import type { UserRole, UserStatus } from "../../constants/auth";

export interface IUser {
  _id: Types.ObjectId;
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone?: string | null;
  image?: string | null;
  role: UserRole;
  status: UserStatus;
  branchId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type AuthenticatedUser = Pick<
  IUser,
  "id" | "name" | "email" | "phone" | "image" | "role" | "status" | "branchId"
>;
