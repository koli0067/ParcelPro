export const USER_ROLES = {
  CUSTOMER: "customer",
  OPERATOR: "operator",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const USER_STATUSES = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
  DEACTIVATED: "deactivated",
} as const;

export type UserStatus = (typeof USER_STATUSES)[keyof typeof USER_STATUSES];

export const BRANCH_STATUSES = {
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;

export type BranchStatus =
  (typeof BRANCH_STATUSES)[keyof typeof BRANCH_STATUSES];
