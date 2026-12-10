"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface ParcelItem {
  _id: string;
  trackingId: string;
  receiverName: string;
  receiverPhone: string;
  originBranch?: { name?: string; branchCode?: string };
  destinationBranch?: { name?: string; branchCode?: string };
  status: string;
  deliveryFee: number;
  codAmount: number;
  createdAt?: string;
}

const API_BASE = `${(
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")}/api/v1`;

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: "easeOut" },
  },
};

export default function CustomerDashboardPage() {
  const [parcels, setParcels] = useState<ParcelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMyParcels = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/parcels`, {
        credentials: "include",
      });
      const data: unknown = await res.json().catch(() => null);
      const message =
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
          ? data.message
          : undefined;

      if (!res.ok) {
        throw new Error(message || "Failed to load your parcels");
      }

      if (
        typeof data !== "object" ||
        data === null ||
        !("data" in data) ||
        !Array.isArray(data.data)
      ) {
        throw new Error("The server returned an invalid parcels response");
      }

      setParcels(data.data as ParcelItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMyParcels();
  }, [loadMyParcels]);

  const total = parcels.length;
  const pending = parcels.filter((p) => p.status === "pending").length;
  const inTransit = parcels.filter((p) =>
    ["picked_up", "in_transit", "out_for_delivery"].includes(p.status),
  ).length;
  const delivered = parcels.filter((p) => p.status === "delivered").length;

  const stats = [
    { label: "Total Bookings", value: total, sub: "All parcels booked" },
    { label: "Pending", value: pending, sub: "Waiting for pickup" },
    { label: "In Transit", value: inTransit, sub: "On the way" },
    { label: "Delivered", value: delivered, sub: "Completed deliveries" },
  ];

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
          <h1 className="text-2xl font-bold text-[#172B4D]">
            Customer Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Book new parcels, track deliveries, and manage your shipments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/customer/dashboard/book-parcel"
              className="inline-block rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:opacity-95"
            >
              + Book New Parcel
            </Link>
          </motion.div>
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/customer/dashboard/track"
              className="inline-block rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Track Parcel
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"
        >
          {error}
          <button
            type="button"
            onClick={() => void loadMyParcels()}
            disabled={loading}
            className="w-fit rounded-md border border-rose-300 px-3 py-1.5 font-medium transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Retrying..." : "Try again"}
          </button>
        </motion.div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <motion.div
            key={item.label}
            variants={cardVariants}
            whileHover={{ y: -3, transition: { duration: 0.18 } }}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {item.label}
            </p>
            <p className="mt-2 text-3xl font-bold text-[#172B4D]">
              {loading ? "—" : item.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Parcels */}
      <motion.div
        variants={cardVariants}
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-[#172B4D]">
            Recent Parcels
          </h2>
          <button
            type="button"
            onClick={() => void loadMyParcels()}
            disabled={loading}
            className="text-xs font-medium text-[#0F766E] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error ? (
          <p className="p-5 text-sm text-slate-500">
            Unable to load parcels. Please try again.
          </p>
        ) : loading ? (
          <p className="p-5 text-sm text-slate-500">Loading parcels...</p>
        ) : parcels.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm text-slate-600">
              You haven't booked any parcels yet.
            </p>
            <Link
              href="/customer/dashboard/book-parcel"
              className="mt-3 inline-block rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-medium text-white transition hover:opacity-95"
            >
              Book Your First Parcel
            </Link>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tracking ID</th>
                <th className="px-4 py-3">Receiver</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {parcels.slice(0, 5).map((parcel) => (
                <tr
                  key={parcel._id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#172B4D]">
                    {parcel.trackingId}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {parcel.receiverName} ({parcel.receiverPhone})
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {parcel.originBranch?.branchCode || "—"} →{" "}
                    {parcel.destinationBranch?.branchCode || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    ৳{parcel.deliveryFee}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-800">
                      {parcel.status.replaceAll("_", " ")}
                    </span>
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
