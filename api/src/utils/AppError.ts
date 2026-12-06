import { ERROR_CODES, type ErrorCode } from "../constants/errorCodes";

class AppError extends Error {
  public statusCode: number;
  public errorCode: ErrorCode;

  constructor(
    statusCode: number,
    message: string,
    errorCode: ErrorCode
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errorCode = errorCode;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;