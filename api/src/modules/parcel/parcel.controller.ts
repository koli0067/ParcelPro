import type { NextFunction, Request, Response } from "express";
import { ERROR_CODES } from "../../constants/errorCodes";
import AppError from "../../utils/AppError";
import type { AuthenticatedUser } from "../user/user.interface";
import { ParcelService } from "./parcel.service";

const getUser = (req: Request): AuthenticatedUser => {
  if (!req.user) {
    throw new AppError(
      401,
      "Authentication is required",
      ERROR_CODES.AUTH_UNAUTHORIZED,
    );
  }
  return req.user;
};

const getRouteParam = (req: Request, name: string): string => {
  const value = req.params[name];
  if (typeof value !== "string") {
    throw new AppError(400, `Invalid ${name}`, ERROR_CODES.VALIDATION_ERROR);
  }
  return value;
};

const createParcel = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await ParcelService.createParcel(getUser(req), req.body);
    res.status(201).json({
      success: true,
      message: "Parcel booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllParcels = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await ParcelService.getAllParcels(getUser(req));
    res.status(200).json({
      success: true,
      message: "Parcels retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const trackParcel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await ParcelService.trackParcelByCode(
      getRouteParam(req, "trackingId"),
    );
    res.status(200).json({
      success: true,
      message: "Parcel tracking info retrieved",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateParcelStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, note } = req.body;
    const result = await ParcelService.updateParcelStatus(
      getRouteParam(req, "id"),
      status,
      note,
      getUser(req),
    );
    res.status(200).json({
      success: true,
      message: "Parcel status updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const ParcelController = {
  createParcel,
  getAllParcels,
  trackParcel,
  updateParcelStatus,
};
