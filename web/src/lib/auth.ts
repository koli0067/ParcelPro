"use client";

import { createAuthClient } from "better-auth/react";

const apiOrigin = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const API_URL = `${apiOrigin}/api/v1`;

export const authClient = createAuthClient({
  baseURL: apiOrigin,
  basePath: "/api/v1/auth",
  fetchOptions: { credentials: "include" },
});

export type UserRole = "customer" | "operator" | "admin";

export const getUserRole = (user: unknown): UserRole | null => {
  if (typeof user !== "object" || user === null || !("role" in user)) {
    return null;
  }

  const role = user.role;
  return role === "customer" || role === "operator" || role === "admin"
    ? role
    : null;
};

export const getDashboardPath = (role: UserRole): string => {
  switch (role) {
    case "customer":
      return "/customer/dashboard";
    case "operator":
      return "/operator/dashboard";
    case "admin":
      return "/admin/dashboard";
  }
};
