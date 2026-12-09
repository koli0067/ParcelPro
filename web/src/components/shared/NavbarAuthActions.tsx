"use client";

import Link from "next/link";
import SignOutButton from "@/components/auth/SignOutButton";
import { authClient, getDashboardPath, getUserRole } from "@/lib/auth";

const actionContainerClass =
  "flex h-10 w-[150px] shrink-0 items-center justify-end gap-3 sm:w-[260px] sm:gap-5";

export default function NavbarAuthActions() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = getUserRole(user);

  if (isPending || (user && !role)) {
    return (
      <div className={actionContainerClass} aria-busy="true">
        <span
          aria-hidden="true"
          className="h-4 w-20 animate-pulse rounded bg-slate-200"
        />
      </div>
    );
  }

  if (user && role) {
    return (
      <div className={actionContainerClass}>
        <Link
          href={getDashboardPath(role)}
          title={user.email}
          className="max-w-12 truncate text-xs font-semibold text-[#172B4D] transition-colors hover:text-[#0F766E] sm:max-w-36 sm:text-sm"
        >
          {user.name?.trim() || user.email}
        </Link>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className={actionContainerClass}>
      <Link
        href="/login"
        className="hidden text-sm font-semibold text-[#172B4D] transition-colors hover:text-[#0F766E] sm:block"
      >
        Login
      </Link>
      <Link
        href="/register"
        className="rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#115E59] hover:shadow-md"
      >
        Get Started
      </Link>
    </div>
  );
}