import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";
import { ERROR_CODES } from "../constants/errorCodes";

const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  next(
    new AppError(
      404,
      `Route not found: ${req.originalUrl}`,
      ERROR_CODES.INTERNAL_ERROR
    )
  );
};

export default notFoundHandler;