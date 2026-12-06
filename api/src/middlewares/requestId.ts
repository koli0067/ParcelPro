import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

const requestId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const id = randomUUID();

  req.requestId = id;
  res.setHeader("X-Request-ID", id);

  next();
};

export default requestId;