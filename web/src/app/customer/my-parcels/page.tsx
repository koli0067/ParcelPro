"use client";

import { motion } from "framer-motion";
import {
  Check,
  Copy,
  PackagePlus,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

interface ParcelItem {
  _id: string;
  trackingId: string;
  senderName: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  originBranch?: { name?: string; branchCode?: string; district?: string };
  destinationBranch?: {
    name?: string;
    branchCode?: string;
    district?: string;
  };
  parcelType?: string;
  weightKg?: number;
  deliveryFee: number;
  codAmount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  status: string;
  createdAt?: string;
}

const apiOrigin = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const API_BASE = apiOrigin.endsWith("/api/v1")
  ? apiOrigin
  : `${apiOrigin}/api/v1`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const readResponse = async (response: Response): Promise<unknown> => {
  const body: unknown = await response.json().catch(() => null);
  const message =
    isRecord(body) && typeof body.message === "string"
      ? body.message
      : undefined;

  if (!response.ok) {
    throw new Error(message || `Request failed (${response.status})`);
  }
  return body;
};

const isParcelItem = (value: unknown): value is ParcelItem =>
  isRecord(value) &&
  typeof value._id === "string" &&
  typeof value.trackingId === "string" &&
  typeof value.receiverName === "string" &&
  typeof value.receiverPhone === "string" &&
  typeof value.receiverAddress === "string" &&
  typeof value.status === "string" &&
  typeof value.deliveryFee === "number" &&
  typeof value.codAmount === "number";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: "easeOut" as const },
  },
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800";
    case "cancelled":
    case "failed":
      return "bg-rose-100 text-rose-800";
    case "in_transit":
    case "out_for_delivery":
    case "picked_up":
      return "bg-teal-100 text-teal-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
};

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState<ParcelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLoadError(null);
    try {
      const res = await fetch(`${API_BASE}/parcels`, {
        credentials: "include",
      });
      const body = await readResponse(res);
      if (!isRecord(body) || !Array.isArray(body.data)) {
        throw new Error("The server returned an invalid parcels response");
      }
      if (!body.data.every(isParcelItem)) {
        throw new Error("The server returned invalid parcel details");
      }
      setParcels(body.data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setLoadError(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadParcels();
  }, [loadParcels]);

  const filteredParcels = useMemo(() => {
    return parcels.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.trackingId.toLowerCase().includes(q) ||
        item.receiverName.toLowerCase().includes(q) ||
        item.receiverPhone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [parcels, statusFilter, searchQuery]);

  const handleCopyTrackingId = async (trackingId: string) => {
    try {
      await navigator.clipboard.writeText(trackingId);
      setCopiedId(trackingId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError("Could not copy tracking ID.");
    }
  };

  const handleCancelParcel = async (parcelId: string) => {
    if (!window.confirm("Cancel this parcel? This action cannot be undone.")) {
      return;
    }

    setCancellingId(parcelId);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE}/parcels/${parcelId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          status: "cancelled",
          note: "Cancelled by customer",
        }),
      });
      await readResponse(res);
      setMessage("Parcel booking cancelled successfully.");
      setParcels((prev) =>
        prev.map((p) =>
          p._id === parcelId ? { ...p, status: "cancelled" } : p,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-6xl space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={cardVariants}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#172B4D]">My Parcels</h1>
          <p className="mt-1 text-sm text-slate-600">
            View all your booked shipments, copy tracking codes, or cancel
            pending orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={loadParcels}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </motion.button>

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/customer/book-parcel"
              className="flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-medium text-white shadow-xs hover:opacity-95"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              <span>Book New Parcel</span>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {message}
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </motion.div>
      )}

      {/* Filter & Search Bar */}
      <motion.div
        variants={cardVariants}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Tracking ID, receiver name, or phone..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0F766E] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="picked_up">Picked Up</option>
          <option value="in_transit">In Transit</option>
          <option value="out_for_delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </motion.div>

      {/* Parcels Table */}
      <motion.div
        variants={cardVariants}
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs"
      >
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading your parcels...</p>
        ) : loadError ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600">
              Could not load parcels. Please try again.
            </p>
            <button
              type="button"
              onClick={() => void loadParcels()}
              className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Retry
            </button>
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600">
              {parcels.length === 0
                ? "You have not booked any parcels yet."
                : "No parcels match your search or status filter."}
            </p>
            <Link
              href="/customer/book-parcel"
              className="mt-3 inline-block rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:opacity-95"
            >
              Book a Parcel
            </Link>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tracking ID</th>
                <th className="px-4 py-3">Receiver</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Fee / COD</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredParcels.map((parcel) => (
                <tr
                  key={parcel._id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#172B4D]">
                        {parcel.trackingId}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyTrackingId(parcel.trackingId)}
                        title="Copy Tracking ID"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#0F766E]"
                      >
                        {copiedId === parcel.trackingId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">
                      {parcel.receiverName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {parcel.receiverPhone} • {parcel.receiverAddress}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    <span className="font-medium text-slate-800">
                      {parcel.originBranch?.branchCode || "—"}
                    </span>{" "}
                    →{" "}
                    <span className="font-medium text-slate-800">
                      {parcel.destinationBranch?.branchCode || "—"}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">
                      Fee: ৳{parcel.deliveryFee}
                    </p>
                    <p className="text-xs text-slate-500">
                      COD: ৳{parcel.codAmount || 0}
                    </p>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadge(
                        parcel.status,
                      )}`}
                    >
                      {parcel.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/customer/track?code=${encodeURIComponent(
                          parcel.trackingId,
                        )}`}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Track
                      </Link>

                      {parcel.status === "pending" && (
                        <button
                          type="button"
                          disabled={cancellingId === parcel._id}
                          onClick={() => handleCancelParcel(parcel._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>
                            {cancellingId === parcel._id
                              ? "Cancelling..."
                              : "Cancel"}
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </motion.div>
  );
}
