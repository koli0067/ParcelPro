"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  PackagePlus,
  Package,
  SearchCheck,
  UserCircle,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "operator" | "admin";
  status: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const navItems = [
  { label: "Dashboard", href: "/customer/dashboard", icon: LayoutDashboard },
  {
    label: "Book Parcel",
    href: "/customer/dashboard/book-parcel",
    icon: PackagePlus,
  },
  { label: "My Parcels", href: "/customer/dashboard/my-parcels", icon: Package },
  {
    label: "Track Parcel",
    href: "/customer/dashboard/track",
    icon: SearchCheck,
  },
  { label: "Profile", href: "/customer/dashboard/profile", icon: UserCircle },
];

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const verifyCustomer = async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/get-session`, {
          credentials: "include",
        });
        const data = await res.json();
        const currentUser: SessionUser | undefined = data?.user;

        if (!res.ok || !currentUser) {
          router.replace("/login");
          return;
        }

        if (currentUser.role === "admin") {
          router.replace("/admin/dashboard");
          return;
        }

        if (currentUser.role === "operator") {
          router.replace("/operator/dashboard");
          return;
        }

        setUser(currentUser);
      } catch {
        router.replace("/login");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyCustomer();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/auth/sign-out`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      router.replace("/login");
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Checking session...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <Link
              href="/"
              className="text-lg font-extrabold tracking-tight text-[#172B4D]"
            >
              Parcel<span className="text-[#0F766E]">Pro</span>
            </Link>
            <p className="text-xs font-medium text-slate-500">Customer</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="customer-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl border border-[#0F766E]/20 bg-[#0F766E]/10"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 transition-colors ${
                    isActive ? "text-[#0F766E]" : "text-slate-400"
                  }`}
                />
                <span
                  className={`relative z-10 transition-colors ${
                    isActive
                      ? "font-semibold text-[#0F766E]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          {user && (
            <div className="mb-3 px-1">
              <p className="truncate text-sm font-semibold text-[#172B4D]">
                {user.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          )}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </motion.button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] text-white">
              <Package className="h-4 w-4" />
            </div>
            <Link
              href="/"
              className="text-lg font-extrabold tracking-tight text-[#172B4D]"
            >
              Parcel<span className="text-[#0F766E]">Pro</span>
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700"
          >
            {menuOpen ? (
              <>
                <X className="h-4 w-4" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Menu className="h-4 w-4" />
                <span>Menu</span>
              </>
            )}
          </button>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-b border-slate-200 bg-white px-4 py-4 md:hidden"
            >
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? "border border-[#0F766E]/20 bg-[#0F766E]/10 font-semibold text-[#0F766E]"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? "text-[#0F766E]" : "text-slate-400"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Main Content */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 p-4 sm:p-6 lg:p-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}