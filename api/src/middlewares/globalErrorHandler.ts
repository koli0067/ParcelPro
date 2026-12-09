import { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import { ERROR_CODES } from "../constants/errorCodes";

const globalErrorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errorCode: string = ERROR_CODES.INTERNAL_ERROR;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errorCode = error.errorCode;
  } else if (typeof error === "object" && error !== null) {
    const errorDetails = error as Record<string, unknown>;
    if (errorDetails.code === 11000) {
      statusCode = 409;
      message = "A resource with these details already exists";
      errorCode = ERROR_CODES.DUPLICATE_RESOURCE;
    } else if (errorDetails.name === "CastError" || errorDetails.name === "ValidationError") {
      statusCode = 400;
      message = error instanceof Error ? error.message : "Invalid request";
      errorCode = ERROR_CODES.VALIDATION_ERROR;
    } else if (
      typeof errorDetails.statusCode === "number" &&
      errorDetails.statusCode >= 400 &&
      errorDetails.statusCode < 600
    ) {
      statusCode = errorDetails.statusCode;
      message = error instanceof Error ? error.message : "Request failed";
      if (statusCode === 401) errorCode = ERROR_CODES.AUTH_UNAUTHORIZED;
      else if (statusCode === 403) errorCode = ERROR_CODES.AUTH_FORBIDDEN;
      else if (statusCode === 409) errorCode = ERROR_CODES.DUPLICATE_RESOURCE;
      else if (statusCode < 500) errorCode = ERROR_CODES.VALIDATION_ERROR;
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    errorCode,
  });
};

export default globalErrorHandler;