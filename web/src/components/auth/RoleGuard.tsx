"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { API_URL, getDashboardPath, type UserRole } from "@/lib/auth";

export default function RoleGuard({
  requiredRole,
  children,
}: {
  requiredRole: UserRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const verify = async () => {
      try {
        const response = await fetch(`${API_URL}/users/me`, {
          credentials: "include",
          cache: "no-store",
        });
        if (response.status === 401 || response.status === 403) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("Unable to verify your account");

        const result = (await response.json()) as {
          data?: { role?: UserRole };
        };
        const userRole = result.data?.role;
        if (
          userRole !== "customer" &&
          userRole !== "operator" &&
          userRole !== "admin"
        ) {
          throw new Error("Your account has an invalid role");
        }
        if (userRole !== requiredRole) {
          router.replace(getDashboardPath(userRole));
          return;
        }
        if (active) setAuthorized(true);
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to verify your account",
          );
        }
      }
    };

    void verify();
    return () => {
      active = false;
    };
  }, [requiredRole, router]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-20 text-center">
        <p role="alert" className="text-red-700">
          {error}
        </p>
        <button
          type="button"
          className="mt-4 font-semibold text-teal-800"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-20 text-center text-slate-600">
        Verifying access...
      </main>
    );
  }

  return <>{children}</>;
}
