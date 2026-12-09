import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../auth/session";
import validateRequest from "../../middlewares/validateRequest";
import { getMyProfile, updateMyProfile } from "./user.controller";

const router = Router();

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().max(30).optional(),
    image: z.url().max(2048).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one profile field is required",
  });

router.use(authenticate);
router.get("/me", getMyProfile);
router.patch("/me", validateRequest(updateProfileSchema), updateMyProfile);

export const UserRoutes = router;
