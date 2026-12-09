import { createTransport } from "nodemailer";
import mongoose from "mongoose";
import env from "../../config/env";
import { USER_ROLES, USER_STATUSES } from "../../constants/auth";
import { User } from "../user/user.model";

const createAuth = async () => {
  const [{ betterAuth }, { mongodbAdapter }] = await Promise.all([
    import("better-auth"),
    import("better-auth/adapters/mongodb"),
  ]);
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("MongoDB must be connected before initializing Better Auth");
  }

  if (env.BETTER_AUTH_SECRET.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long");
  }

  const smtpConfigured = Boolean(
    env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASSWORD,
  );
  const mailTransport = smtpConfigured
    ? createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      })
    : null;

  return betterAuth({
    appName: "ParcelPro",
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/v1/auth",
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.WEB_ORIGIN],
    database: mongodbAdapter(database, {
      client: mongoose.connection.getClient(),
      transaction: false,
    }),
    user: {
      modelName: "user",
      additionalFields: {
        role: {
          type: "string",
          required: true,
          defaultValue: USER_ROLES.CUSTOMER,
          input: false,
        },
        status: {
          type: "string",
          required: true,
          defaultValue: USER_STATUSES.ACTIVE,
          input: false,
        },
        branchId: { type: "string", required: false, input: false },
        phone: { type: "string", required: false },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        if (!mailTransport) {
          throw new Error(
            "Password recovery email is unavailable until SMTP is configured",
          );
        }

        await mailTransport.sendMail({
          from: env.SMTP_FROM || env.SMTP_USER,
          to: user.email,
          subject: "Reset your ParcelPro password",
          text: `Use this link to reset your ParcelPro password: ${url}`,
        });
      },
    },
    session: { cookieCache: { enabled: false } },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 5 },
        "/request-password-reset": { window: 60, max: 3 },
        "/reset-password": { window: 60, max: 5 },
      },
    },
    advanced: { useSecureCookies: env.NODE_ENV === "production" },
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => ({
            data: {
              ...newUser,
              role: USER_ROLES.CUSTOMER,
              status: USER_STATUSES.ACTIVE,
              branchId: null,
            },
          }),
        },
      },
      session: {
        create: {
          before: async (session) => {
            const user = await User.findById(session.userId).select("status");
            return user?.status === USER_STATUSES.ACTIVE;
          },
        },
      },
    },
  });
};

let authInstance: ReturnType<typeof createAuth> | undefined;

export const getAuth = () => {
  authInstance ??= createAuth();
  return authInstance;
};
