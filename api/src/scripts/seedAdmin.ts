import mongoose from "mongoose";
import connectDB from "../config/db";
import { USER_ROLES, USER_STATUSES } from "../constants/auth";
import { User } from "../modules/user/user.model";

const seedAdmin = async (): Promise<void> => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "ParcelPro Administrator";

  if (!email || !password || password.length < 12) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before seeding",
    );
  }

  await connectDB();
  const { revokeUserSessions } = await import("../modules/auth/session.js");
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== USER_ROLES.ADMIN) {
      throw new Error("The configured admin email already belongs to a non-admin account");
    }
    console.log("The initial admin account already exists");
    return;
  }

  const { getAuth } = await import("../modules/auth/auth.js");
  const auth = await getAuth();
  const result = await auth.api.signUpEmail({
    body: { name, email, password },
  });
  const admin = await User.findByIdAndUpdate(
    result.user.id,
    {
      $set: {
        role: USER_ROLES.ADMIN,
        status: USER_STATUSES.ACTIVE,
        branchId: null,
      },
    },
    { new: true, runValidators: true },
  );
  if (!admin) throw new Error("Initial admin account was not persisted");
  await revokeUserSessions(admin._id.toString());

  console.log(`Initial admin account created: ${admin.email}`);
};

seedAdmin()
  .catch((error: unknown) => {
    console.error("Admin seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
