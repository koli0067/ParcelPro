import type { BranchStatus } from "../../constants/auth";

export interface IBranch {
  branchCode: string;
  name: string;
  address: string;
  district: string;
  area: string;
  phone: string;
  status: BranchStatus;
  createdAt?: Date;
  updatedAt?: Date;
}