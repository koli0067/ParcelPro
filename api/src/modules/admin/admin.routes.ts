import { Router } from "express";
import { z } from "zod";
import { USER_ROLES, USER_STATUSES } from "../../constants/auth";
import validateRequest from "../../middlewares/validateRequest";
import { authenticate, authorizeRoles } from "../auth/session";
import {
  createOperator,
  listUsers,
  updateUserStatus,
} from "./admin.controller";

const router = Router();

const createOperatorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().min(12).max(128),
  phone: z.string().trim().max(30).optional(),
  branchId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid branch ID"),
});

const updateStatusSchema = z.object({
  status: z.enum(Object.values(USER_STATUSES)),
});

router.use(authenticate, authorizeRoles(USER_ROLES.ADMIN));
router.get("/users", listUsers);
router.post(
  "/operators",
  validateRequest(createOperatorSchema),
  createOperator,
);
router.patch(
  "/users/:id/status",
  validateRequest(updateStatusSchema),
  updateUserStatus,
);

export const AdminRoutes = router;
