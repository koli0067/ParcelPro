import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import AppError from "../utils/AppError";
import { ERROR_CODES } from "../constants/errorCodes";

type RequestPart = "body" | "params" | "query";

const validateRequest = (
  schema: ZodType,
  part: RequestPart = "body"
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => issue.message)
        .join(", ");

      return next(
        new AppError(
          400,
          message,
          ERROR_CODES.VALIDATION_ERROR
        )
      );
    }

    if (part === "query") {
      Object.defineProperty(req, "query", {
        configurable: true,
        enumerable: true,
        value: result.data,
      });
    } else {
      Object.assign(req, { [part]: result.data });
    }
    next();
  };
};

export default validateRequest;