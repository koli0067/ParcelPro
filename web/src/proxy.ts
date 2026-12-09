import { type NextRequest, NextResponse } from "next/server";

const apiOrigin = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const dashboardRoles = {
  "/customer/dashboard": "customer",
  "/operator/dashboard": "operator",
  "/admin/dashboard": "admin",
} as const;

const dashboardPaths = {
  customer: "/customer/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
} as const;

export async function proxy(request: NextRequest) {
  const dashboardPath = Object.keys(dashboardRoles).find(
    (path) =>
      request.nextUrl.pathname === path ||
      request.nextUrl.pathname.startsWith(`${path}/`),
  ) as keyof typeof dashboardRoles | undefined;
  if (!dashboardPath) return NextResponse.next();

  const cookie = request.headers.get("cookie");
  if (!cookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const response = await fetch(`${apiOrigin}/api/v1/users/me`, {
      headers: { cookie },
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (!response.ok) {
      return NextResponse.json(
        { message: "Unable to verify dashboard access" },
        { status: 503 },
      );
    }

    const result = (await response.json()) as {
      data?: { role?: keyof typeof dashboardPaths };
    };
    const role = result.data?.role;
    if (role !== "customer" && role !== "operator" && role !== "admin") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (role !== dashboardRoles[dashboardPath]) {
      return NextResponse.redirect(new URL(dashboardPaths[role], request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.json(
      { message: "Authentication service is unavailable" },
      { status: 503 },
    );
  }
}

export const config = {
  matcher: [
    "/customer/dashboard/:path*",
    "/operator/dashboard/:path*",
    "/admin/dashboard/:path*",
  ],
};
