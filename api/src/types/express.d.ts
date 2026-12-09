import type { AuthenticatedUser } from "../modules/user/user.interface";

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      requestId?: string;
    }
  }
}

export {};