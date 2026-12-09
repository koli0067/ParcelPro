import { Types } from "mongoose";
import type { Request, RequestHandler } from "express";
import {
  BRANCH_STATUSES,
  USER_ROLES,
  USER_STATUSES,
  type UserRole,
} from "../../constants/auth";
import { Branch } from "../branch/branch.model";
import { User } from "../user/user.model";
import type { AuthenticatedUser, IUser } from "../user/user.interface";
import AppError from "../../utils/AppError";
import { ERROR_CODES } from "../../constants/errorCodes";

export const getCurrentSession = async (req: Request) => {
  const [{ fromNodeHeaders }, { getAuth }] = await Promise.all([
    import("better-auth/node"),
    import("./auth.js"),
  ]);
  const auth = await getAuth();
  return auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
    query: { disableCookieCache: true },
  });
};

export const handleAuthRequest: RequestHandler = async (req, res, next) => {
  try {
    const [{ toNodeHandler }, { getAuth }] = await Promise.all([
      import("better-auth/node"),
      import("./auth.js"),
    ]);
    await toNodeHandler(await getAuth())(req, res);
  } catch (error) {
    next(error);
  }
};

export const revokeUserSessions = async (userId: string): Promise<void> => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Cannot revoke sessions for an invalid user ID");
  }

  const database = User.db.db;
  if (!database) {
    throw new Error("MongoDB is not available while revoking user sessions");
  }

  await database
    .collection("session")
    .deleteMany({ userId: new Types.ObjectId(userId) });
};

const getActiveUser = async (req: Request): Promise<IUser | null> => {
  const session = await getCurrentSession(req);
  if (!session) return null;

  const user = await User.findById(session.user.id);
  if (!user || user.status !== USER_STATUSES.ACTIVE) {
    await revokeUserSessions(session.user.id);
    return null;
  }

  return user;
};

const toAuthenticatedUser = (user: IUser): AuthenticatedUser => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  image: user.image,
  role: user.role,
  status: user.status,
  branchId: user.branchId,
});

export const checkAuthSession: RequestHandler = async (req, res, next) => {
  try {
    const session = await getCurrentSession(req);
    if (!session) {
      await handleAuthRequest(req, res, next);
      return;
    }

    const user = await User.findById(session.user.id);
    if (!user || user.status !== USER_STATUSES.ACTIVE) {
      await revokeUserSessions(session.user.id);
      res.status(401).json({
        success: false,
        message: "Account is suspended or deactivated",
        errorCode: ERROR_CODES.AUTH_ACCOUNT_INACTIVE,
      });
      return;
    }

    await handleAuthRequest(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const user = await getActiveUser(req);
    if (!user) {
      throw new AppError(
        401,
        "Authentication is required",
        ERROR_CODES.AUTH_UNAUTHORIZED,
      );
    }

    if (user.role === USER_ROLES.OPERATOR) {
      const branch = user.branchId
        ? await Branch.findById(user.branchId).select("status")
        : null;
      if (!branch || branch.status !== BRANCH_STATUSES.ACTIVE) {
        throw new AppError(
          403,
          "The operator's assigned branch is not active",
          ERROR_CODES.AUTH_FORBIDDEN,
        );
      }
    }

    req.user = toAuthenticatedUser(user);
    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeRoles =
  (...allowedRoles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      next(
        new AppError(
          401,
          "Authentication is required",
          ERROR_CODES.AUTH_UNAUTHORIZED,
        ),
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          403,
          "You are not allowed to perform this action",
          ERROR_CODES.AUTH_FORBIDDEN,
        ),
      );
      return;
    }

    next();
  };

export const assertResourceOwner = (
  user: AuthenticatedUser,
  ownerId: string,
): void => {
  if (
    user.role !== USER_ROLES.ADMIN &&
    (user.role !== USER_ROLES.CUSTOMER || user.id !== ownerId)
  ) {
    throw new AppError(
      403,
      "You are not allowed to access this resource",
      ERROR_CODES.AUTH_FORBIDDEN,
    );
  }
};

export interface ParcelAccessRecord {
  customerId: string;
  branchId?: string | null;
  currentBranchId?: string | null;
  originBranchId?: string | null;
  destinationBranchId?: string | null;
}

export const assertParcelAccess = (
  user: AuthenticatedUser,
  parcel: ParcelAccessRecord,
): void => {
  if (user.role === USER_ROLES.ADMIN) return;
  if (user.role === USER_ROLES.CUSTOMER) {
    assertResourceOwner(user, parcel.customerId);
    return;
  }

  const parcelBranches = [
    parcel.branchId,
    parcel.currentBranchId,
    parcel.originBranchId,
    parcel.destinationBranchId,
  ];

  if (!user.branchId || !parcelBranches.includes(user.branchId)) {
    throw new AppError(
      403,
      "This parcel is outside your assigned branch",
      ERROR_CODES.AUTH_FORBIDDEN,
    );
  }
};

