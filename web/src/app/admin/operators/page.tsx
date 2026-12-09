"use client";

import { useEffect, useState } from "react";

interface BranchItem {
  _id?: string;
  id?: string;
  branchCode: string;
  name: string;
  district: string;
  status: "active" | "inactive";
}

interface UserItem {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "customer" | "operator" | "admin";
  status: "active" | "suspended" | "deactivated";
  branchId?: string | null;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  branchId: "",
};

export default function AdminOperatorsPage() {
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [operators, setOperators] = useState<UserItem[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeBranches = branches.filter((b) => b.status === "active");

  const getBranchLabel = (branchId?: string | null) => {
    if (!branchId) return "Unassigned";
    const found = branches.find((b) => (b._id || b.id) === branchId);
    return found ? `${found.name} (${found.branchCode})` : branchId;
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [branchRes, usersRes] = await Promise.all([
        fetch(`${API_BASE}/branches`, { credentials: "include" }),
        fetch(`${API_BASE}/admin/users`, { credentials: "include" }),
      ]);

      const branchData = await branchRes.json();
      const usersData = await usersRes.json();

      if (!branchRes.ok) {
        throw new Error(branchData.message || "Failed to load branches");
      }
      if (!usersRes.ok) {
        throw new Error(usersData.message || "Failed to load operators");
      }

      const branchList: BranchItem[] = Array.isArray(branchData.data)
        ? branchData.data
        : Array.isArray(branchData.data?.branches)
          ? branchData.data.branches
          : [];

      const userList: UserItem[] = Array.isArray(usersData.data)
        ? usersData.data
        : [];

      setBranches(branchList);
      setOperators(userList.filter((u) => u.role === "operator"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/admin/operators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim() || undefined,
          branchId: form.branchId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create operator");
      }

      setMessage("Operator account created successfully.");
      setForm(initialForm);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    operator: UserItem,
    nextStatus: "active" | "suspended" | "deactivated",
  ) => {
    const userId = operator._id || operator.id;
    if (!userId) return;

    setError(null);
    setMessage(null);

    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update operator status");
      }

      setMessage(`Operator status updated to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172B4D]">Operators</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create branch operator accounts, assign active branches, and manage
          account status.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Create Operator Form */}
      {/* <form
        onSubmit={handleCreateOperator}
        className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Rafiqul Islam"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Email *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="operator@parcelpro.com"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Password (min 12 chars) *
          </label>
          <input
            type="password"
            required
            minLength={12}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••••••"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Phone
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="018XXXXXXXX"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700">
            Assign Active Branch *
          </label>
          <select
            required
            value={form.branchId}
            onChange={(e) => setForm({ ...form, branchId: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select an active branch</option>
            {activeBranches.map((branch) => {
              const id = branch._id || branch.id || "";
              return (
                <option key={id} value={id}>
                  {branch.name} ({branch.branchCode}) — {branch.district}
                </option>
              );
            })}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={submitting || activeBranches.length === 0}
            className="rounded-lg bg-[#172B4D] px-4 py-2 text-sm font-medium text-white hover:opacity-95 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Operator"}
          </button>
          {activeBranches.length === 0 && (
            <span className="ml-3 text-xs text-amber-700">
              Create an active branch first to assign operators.
            </span>
          )}
        </div>
      </form> */}


    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="mb-7">
        <h2 className="text-xl font-bold text-[#172B4D]">
        Create New Operator
        </h2>
        <p className="mt-1 text-sm text-slate-500">
        Add a new branch operator and assign them to an active branch.
        </p>
    </div>

    <form
        onSubmit={handleCreateOperator}
        className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
    >
        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Full Name <span className="text-red-500">*</span>
        </label>
        <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Rafiqul Islam"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Email Address <span className="text-red-500">*</span>
        </label>
        <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="operator@parcelpro.com"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Password <span className="text-red-500">*</span>
        </label>
        <input
            type="password"
            required
            minLength={12}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimum 12 characters"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        <p className="mt-1.5 text-xs text-slate-400">
            Password must contain at least 12 characters.
        </p>
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Phone Number
        </label>
        <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="018XXXXXXXX"
            pattern="01[3-9][0-9]{8}"
            maxLength={11}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div className="sm:col-span-2">
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Assign Active Branch <span className="text-red-500">*</span>
        </label>
        <select
            required
            value={form.branchId}
            onChange={(e) => setForm({ ...form, branchId: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        >
            <option value="">Select an active branch</option>
            {activeBranches.map((branch) => {
            const id = branch._id || branch.id || "";
            return (
                <option key={id} value={id}>
                {branch.name} ({branch.branchCode}) — {branch.district}
                </option>
            );
            })}
        </select>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:col-span-2 lg:col-span-3 sm:flex-row sm:items-center sm:justify-between">
        {activeBranches.length === 0 && (
            <p className="text-xs text-amber-700">
            Create an active branch first to assign operators.
            </p>
        )}

        <button
            type="submit"
            disabled={submitting || activeBranches.length === 0}
            className="rounded-xl bg-[#172B4D] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#243B61] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto"
        >
            {submitting ? "Creating Operator..." : "+ Create Operator"}
        </button>
        </div>
    </form>
    </div>


      {/* Operators List */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-5 text-sm text-slate-500">Loading operators...</p>
        ) : operators.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No operators created yet.</p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Assigned Branch</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Change Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {operators.map((op, idx) => (
                <tr key={op._id || op.id || idx}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {op.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{op.email}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {getBranchLabel(op.branchId)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        op.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {op.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <select
                      value={op.status}
                      onChange={(e) =>
                        handleStatusChange(
                          op,
                          e.target.value as
                            | "active"
                            | "suspended"
                            | "deactivated",
                        )
                      }
                      className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700"
                    >
                      <option value="active">active</option>
                      <option value="suspended">suspended</option>
                      <option value="deactivated">deactivated</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}