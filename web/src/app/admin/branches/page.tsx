"use client";

import { useEffect, useState } from "react";

interface BranchItem {
  _id?: string;
  id?: string;
  branchCode: string;
  name: string;
  address: string;
  district: string;
  area: string;
  phone: string;
  status: "active" | "inactive";
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const initialForm = {
  branchCode: "",
  name: "",
  address: "",
  district: "",
  area: "",
  phone: "",
};

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchBranches = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/branches`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load branches");
      }
      const list = Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.data?.branches)
          ? data.data.branches
          : [];
      setBranches(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/branches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          branchCode: form.branchCode.trim().toUpperCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create branch");
      }

      setMessage("Branch created successfully.");
      setForm(initialForm);
      await fetchBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (branch: BranchItem) => {
    const branchId = branch._id || branch.id;
    if (!branchId) return;

    setError(null);
    setMessage(null);
    const nextStatus = branch.status === "active" ? "inactive" : "active";

    try {
      const res = await fetch(`${API_BASE}/branches/${branchId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update status");
      }
      setMessage(`Branch status updated to ${nextStatus}.`);
      await fetchBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172B4D]">Branches</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create new branches and toggle active or inactive status.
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

      {/* Create Branch Form */}

    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="mb-7">
        <h2 className="text-xl font-bold text-[#172B4D]">
        Add New Branch
        </h2>
        <p className="mt-1 text-sm text-slate-500">
        Enter the branch information to add a new location.
        </p>
    </div>

    <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
    >
        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Branch Code <span className="text-red-500">*</span>
        </label>
        <input
            type="text"
            required
            value={form.branchCode}
            onChange={(e) =>
            setForm({ ...form, branchCode: e.target.value })
            }
            placeholder="DHK-MIR"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Branch Name <span className="text-red-500">*</span>
        </label>
        <input
            type="text"
            required
            value={form.name}
            onChange={(e) =>
            setForm({ ...form, name: e.target.value })
            }
            placeholder="Mirpur Branch"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Phone Number <span className="text-red-500">*</span>
        </label>
        <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
            }
            placeholder="017XXXXXXXX"
            pattern="01[3-9][0-9]{8}"
            maxLength={11}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            District <span className="text-red-500">*</span>
        </label>
        <input
            type="text"
            required
            value={form.district}
            onChange={(e) =>
            setForm({ ...form, district: e.target.value })
            }
            placeholder="Dhaka"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Area <span className="text-red-500">*</span>
        </label>
        <input
            type="text"
            required
            value={form.area}
            onChange={(e) =>
            setForm({ ...form, area: e.target.value })
            }
            placeholder="Mirpur-10"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
            Full Address <span className="text-red-500">*</span>
        </label>
        <input
            type="text"
            required
            value={form.address}
            onChange={(e) =>
            setForm({ ...form, address: e.target.value })
            }
            placeholder="Road / Landmark details"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-[#172B4D] focus:bg-white focus:ring-2 focus:ring-[#172B4D]/10"
        />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-5 sm:col-span-2 lg:col-span-3">
        <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#172B4D] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#243B61] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
            {submitting ? "Creating Branch..." : "+ Create Branch"}
        </button>
        </div>
    </form>
    </div>


      {/* Branches Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-5 text-sm text-slate-500">Loading branches...</p>
        ) : branches.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No branches found yet.</p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">District / Area</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {branches.map((branch, idx) => (
                <tr key={branch._id || branch.id || idx}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">
                    {branch.branchCode}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {branch.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {branch.district} — {branch.area}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{branch.phone}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        branch.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {branch.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(branch)}
                      className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {branch.status === "active" ? "Deactivate" : "Activate"}
                    </button>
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