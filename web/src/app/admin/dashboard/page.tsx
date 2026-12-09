"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface BranchItem {
  _id?: string;
  id?: string;
  status: "active" | "inactive";
}

interface UserItem {
  _id?: string;
  id?: string;
  role: "customer" | "operator" | "admin";
  status: "active" | "suspended" | "deactivated";
}

interface DashboardStats {
  totalBranches: number;
  activeBranches: number;
  totalOperators: number;
  totalCustomers: number;
  totalUsers: number;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBranches: 0,
    activeBranches: 0,
    totalOperators: 0,
    totalCustomers: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const [branchesRes, usersRes] = await Promise.all([
        fetch(`${API_BASE}/branches`, { credentials: "include" }),
        fetch(`${API_BASE}/admin/users`, { credentials: "include" }),
      ]);

      const branchesData = await branchesRes.json();
      const usersData = await usersRes.json();

      if (!branchesRes.ok) {
        throw new Error(branchesData.message || "Failed to load branch stats");
      }
      if (!usersRes.ok) {
        throw new Error(usersData.message || "Failed to load user stats");
      }

      const branchList: BranchItem[] = Array.isArray(branchesData.data)
        ? branchesData.data
        : Array.isArray(branchesData.data?.branches)
          ? branchesData.data.branches
          : [];

      const userList: UserItem[] = Array.isArray(usersData.data)
        ? usersData.data
        : [];

      setStats({
        totalBranches: branchList.length,
        activeBranches: branchList.filter((b) => b.status === "active").length,
        totalOperators: userList.filter((u) => u.role === "operator").length,
        totalCustomers: userList.filter((u) => u.role === "customer").length,
        totalUsers: userList.length,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const cards = [
    {
      label: "Total Branches",
      value: stats.totalBranches,
      sub: `${stats.activeBranches} active`,
      href: "/admin/branches",
    },
    {
      label: "Total Operators",
      value: stats.totalOperators,
      sub: "Assigned branch staff",
      href: "/admin/operators",
    },
    {
      label: "Total Customers",
      value: stats.totalCustomers,
      sub: "Registered senders",
      href: "/admin/users",
    },
    {
      label: "All Users",
      value: stats.totalUsers,
      sub: "Customers, operators & admins",
      href: "/admin/users",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172B4D]">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of branches, operators, and users across ParcelPro.
          </p>
        </div>
        <button
          type="button"
          onClick={loadDashboardStats}
          className="w-fit rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Refresh Stats
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-xs"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-bold text-[#172B4D]">
              {loading ? "—" : card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-[#172B4D]">
          Quick Navigation
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link
            href="/admin/branches"
            className="rounded-lg bg-[#172B4D] px-4 py-2 text-xs font-medium text-white hover:opacity-95"
          >
            Manage Branches
          </Link>
          <Link
            href="/admin/operators"
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Manage Operators
          </Link>
          <Link
            href="/admin/users"
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Manage Users
          </Link>
          <Link
            href="/admin/parcels"
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            View Parcels
          </Link>
          <Link
            href="/admin/payments"
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            View Payments
          </Link>
        </div>
      </div>
    </div>
  );
}