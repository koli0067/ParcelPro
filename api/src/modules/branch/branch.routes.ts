import express from "express";
import { z } from "zod";
import { BRANCH_STATUSES, USER_ROLES } from "../../constants/auth";
import validateRequest from "../../middlewares/validateRequest";
import { authenticate, authorizeRoles } from "../auth/session";
import { BranchController } from "./branch.controller";

const router = express.Router();

router.get("/", BranchController.getAllBranches);
router.get("/:id", BranchController.getBranchById);
router.post(
  "/",
  authenticate,
  authorizeRoles(USER_ROLES.ADMIN),
  validateRequest(
    z.object({
      branchCode: z.string().trim().min(1).max(30),
      name: z.string().trim().min(1).max(100),
      address: z.string().trim().min(1).max(250),
      district: z.string().trim().min(1).max(100),
      area: z.string().trim().min(1).max(100),
      phone: z.string().trim().min(1).max(30),
    }),
  ),
  BranchController.createBranch,
);
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles(USER_ROLES.ADMIN),
  validateRequest(
    z.object({ status: z.enum(Object.values(BRANCH_STATUSES)) }),
  ),
  BranchController.updateBranchStatus,
);

export const BranchRouters = router;