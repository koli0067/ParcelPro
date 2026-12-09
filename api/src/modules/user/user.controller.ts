import type { RequestHandler } from "express";
import { User } from "./user.model";
import AppError from "../../utils/AppError";
import { ERROR_CODES } from "../../constants/errorCodes";

export const getMyProfile: RequestHandler = async (req, res, next) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      throw new AppError(404, "User not found", ERROR_CODES.RESOURCE_NOT_FOUND);
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        image: user.image,
        role: user.role,
        status: user.status,
        branchId: user.branchId,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfile: RequestHandler = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user?.id,
      { $set: req.body },
      { new: true, runValidators: true },
    );
    if (!user) {
      throw new AppError(404, "User not found", ERROR_CODES.RESOURCE_NOT_FOUND);
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        image: user.image,
        role: user.role,
        status: user.status,
        branchId: user.branchId,
      },
    });
  } catch (error) {
    next(error);
  }
};
