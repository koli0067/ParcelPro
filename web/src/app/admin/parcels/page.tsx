"use client";

import { useEffect, useMemo, useState } from "react";

interface ParcelItem {
  _id?: string;
  id?: string;
  trackingId?: string;
  trackingCode?: string;
  senderName?: string;
  receiverName?: string;
  receiverPhone?: string;
  originBranch?: string | { name?: string; branchCode?: string };
  destinationBranch?: string | { name?: string; branchCode?: string };
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  codAmount?: number;
  deliveryFee?: number;
  createdAt?: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const formatBranch = (
  branch?: string | { name?: string; branchCode?: string },
) => {
  if (!branch) return "—";
  if (typeof branch === "string") return branch;
  return branch.branchCode
    ? `${branch.name || "Branch"} (${branch.branchCode})`
    : branch.name || "—";
};

export default function AdminParcelsPage() {
  const [parcels, setParcels] = useState<ParcelItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedParcel, setSelectedParcel] = useState<ParcelItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchParcels = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/parcels`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load parcels");
      }
      const list = Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.data?.parcels)
          ? data.data.parcels
          : [];
      setParcels(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParcels();
  }, []);

  const filteredParcels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parcels.filter((p) => {
      const st = (p.status || "").toLowerCase();
      const matchesStatus = statusFilter === "all" || st === statusFilter;
      const track = (p.trackingId || p.trackingCode || "").toLowerCase();
      const matchesSearch =
        !q ||
        track.includes(q) ||
        (p.senderName || "").toLowerCase().includes(q) ||
        (p.receiverName || "").toLowerCase().includes(q) ||
        (p.receiverPhone || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [parcels, search, statusFilter]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172B4D]">Parcels</h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect all parcels across branches, check status, and view details.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchParcels}
          className="w-fit rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Refresh Parcels
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by tracking ID, sender, receiver, or phone..."
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="picked_up">Picked Up</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Parcels Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-5 text-sm text-slate-500">Loading parcels...</p>
        ) : filteredParcels.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No parcels found.</p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tracking</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Receiver</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredParcels.map((parcel, idx) => {
                const pid = parcel._id || parcel.id || String(idx);
                const code =
                  parcel.trackingId || parcel.trackingCode || `PR-${idx + 1}`;
                return (
                  <tr key={pid}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#172B4D]">
                      {code}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatBranch(parcel.originBranch)} →{" "}
                      {formatBranch(parcel.destinationBranch)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {parcel.receiverName || "—"}
                      {parcel.receiverPhone ? ` (${parcel.receiverPhone})` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-800">
                        {parcel.status || "unknown"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedParcel(parcel)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Selected Parcel Inspector */}
      {selectedParcel && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#172B4D]">
              Parcel Details:{" "}
              {selectedParcel.trackingId ||
                selectedParcel.trackingCode ||
                selectedParcel._id}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedParcel(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-3">
            <div>
              <span className="font-medium text-slate-800">Sender:</span>{" "}
              {selectedParcel.senderName || "—"}
            </div>
            <div>
              <span className="font-medium text-slate-800">Receiver:</span>{" "}
              {selectedParcel.receiverName || "—"}
            </div>
            <div>
              <span className="font-medium text-slate-800">Status:</span>{" "}
              {selectedParcel.status || "—"}
            </div>
            <div>
              <span className="font-medium text-slate-800">Payment:</span>{" "}
              {selectedParcel.paymentMethod || "—"} (
              {selectedParcel.paymentStatus || "—"})
            </div>
            <div>
              <span className="font-medium text-slate-800">COD Amount:</span>{" "}
              {selectedParcel.codAmount ?? 0}
            </div>
            <div>
              <span className="font-medium text-slate-800">Delivery Fee:</span>{" "}
              {selectedParcel.deliveryFee ?? 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}