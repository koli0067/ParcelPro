"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  UserCog,
  Users,
  Package,
  CreditCard,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Branches", href: "/admin/branches", icon: Building2 },
  { label: "Operators", href: "/admin/operators", icon: UserCog },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Parcels", href: "/admin/parcels", icon: Package },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <RoleGuard requiredRole="admin">
       <div className="relative min-h-[calc(100vh-4rem)] overflow-x-clip bg-slate-50"> 
      
        {/* Subtle Ambient Glows (Hero style) */}
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, 18, 0],
                  y: [0, 14, 0],
                }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none fixed -right-32 top-20 h-80 w-80 rounded-full bg-teal-100/50 blur-3xl"
        />
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, -16, 0],
                  y: [0, -18, 0],
                }
          }
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none fixed -bottom-32 left-40 h-80 w-80 rounded-full bg-blue-100/40 blur-3xl"
        />

        {/* Mobile Header */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/90 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#172B4D]">ParcelPro Admin</p>
              <p className="text-[11px] text-slate-500">Control Center</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#172B4D] shadow-xs transition hover:border-teal-300 hover:bg-teal-50/50"
          >
            {mobileMenuOpen ? (
              <>
                <X className="h-4 w-4 text-teal-700" />
                Close
              </>
            ) : (
              <>
                <Menu className="h-4 w-4 text-teal-700" />
                Menu
              </>
            )}
          </button>
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1600px]">
          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.aside
                initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full border-b border-slate-200 bg-white p-4 lg:hidden"
              >
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                          isActive
                            ? "bg-teal-700 text-white shadow-sm shadow-teal-700/20"
                            : "text-slate-600 hover:bg-teal-50/70 hover:text-teal-800"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            isActive ? "text-white" : "text-slate-400"
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Desktop Sidebar */}
          <aside className="hidden w-64 shrink-0 border-r border-slate-200/90 bg-white/95 backdrop-blur-xs lg:block lg:min-h-[calc(100vh-4rem)]">
            <div className="sticky top-6 flex min-h-[calc(100vh-7rem)] flex-col justify-between p-4">
              <div>
                {/* Brand / Role Box */}
                <div className="mb-6 rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50 to-white p-4 shadow-xs">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-800 ring-1 ring-teal-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                    Admin Role
                  </div>
                  <p className="mt-2.5 text-base font-extrabold tracking-tight text-[#172B4D]">
                    ParcelPro Hub
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    Nationwide branches, staff &amp; parcel oversight
                  </p>
                </div>

                {/* Navigation */}
                <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Management
                </p>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                          isActive
                            ? "bg-teal-700 text-white shadow-md shadow-teal-700/20"
                            : "text-slate-600 hover:bg-teal-50/70 hover:text-teal-800"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            isActive
                              ? "text-white"
                              : "text-slate-400 group-hover:scale-105 group-hover:text-teal-700"
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Footer Link */}
              <div className="mt-6 border-t border-slate-100 pt-3">
                <Link
                  href="/"
                  className="group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#172B4D]"
                >
                  <span className="flex items-center gap-2">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                    Public Website
                  </span>
                  <span className="text-[11px] text-teal-700 opacity-0 transition-opacity group-hover:opacity-100">
                    Home
                  </span>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="min-w-0 flex-1 p-5 sm:p-7 lg:p-8">{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}