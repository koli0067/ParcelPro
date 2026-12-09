import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { revokeUserSessions } from "../auth/session";
import { BRANCH_STATUSES, USER_ROLES, USER_STATUSES } from "../../constants/auth";
import { Branch } from "../branch/branch.model";
import { User } from "../user/user.model";
import AppError from "../../utils/AppError";
import { ERROR_CODES } from "../../constants/errorCodes";

export const createOperator: RequestHandler = async (req, res, next) => {
  try {
    const branch = await Branch.findById(req.body.branchId).select("status");
    if (!branch || branch.status !== BRANCH_STATUSES.ACTIVE) {
      throw new AppError(
        400,
        "Operators must be assigned to an active branch",
        ERROR_CODES.BRANCH_INACTIVE,
      );
    }
    const existing = await User.findOne({
      email: req.body.email.trim().toLowerCase(),
    }).select("_id");
    if (existing) {
      throw new AppError(
        409,
        "An account with this email already exists",
        ERROR_CODES.DUPLICATE_RESOURCE,
      );
    }

    const { getAuth } = await import("../auth/auth.js");
    const auth = await getAuth();
    const result = await auth.api.signUpEmail({
      body: {
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        phone: req.body.phone,
      },
    });

    const operator = await User.findByIdAndUpdate(
      result.user.id,
      {
        $set: {
          role: USER_ROLES.OPERATOR,
          status: USER_STATUSES.ACTIVE,
          branchId: branch._id.toString(),
        },
      },
      { new: true, runValidators: true },
    );
    if (!operator) {
      throw new AppError(
        500,
        "Operator account could not be finalized",
        ERROR_CODES.INTERNAL_ERROR,
      );
    }

    await revokeUserSessions(operator._id.toString());
    res.status(201).json({
      success: true,
      data: {
        id: operator._id.toString(),
        name: operator.name,
        email: operator.email,
        phone: operator.phone,
        role: operator.role,
        status: operator.status,
        branchId: operator.branchId,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const listUsers: RequestHandler = async (_req, res, next) => {
  try {
    const users = await User.find()
      .select("name email phone image role status branchId createdAt")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    if (!Types.ObjectId.isValid(id)) {
      throw new AppError(400, "Invalid user ID", ERROR_CODES.VALIDATION_ERROR);
    }
    if (req.user?.id === id) {
      throw new AppError(
        400,
        "You cannot change your own account status",
        ERROR_CODES.VALIDATION_ERROR,
      );
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: { status: req.body.status } },
      { new: true, runValidators: true },
    );
    if (!user) {
      throw new AppError(404, "User not found", ERROR_CODES.RESOURCE_NOT_FOUND);
    }

    if (user.status !== USER_STATUSES.ACTIVE) {
      await revokeUserSessions(user._id.toString());
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        branchId: user.branchId,
      },
    });
  } catch (error) {
    next(error);
  }
};
