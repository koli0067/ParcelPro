"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  SearchCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

interface TimelineEntry {
  status: string;
  updatedAt: string;
}

interface TrackedParcel {
  trackingId: string;
  status: string;
  originBranch?: { name?: string; branchCode?: string; district?: string };
  destinationBranch?: {
    name?: string;
    branchCode?: string;
    district?: string;
  };
  timeline: TimelineEntry[];
  createdAt?: string;
  updatedAt?: string;
}

const apiOrigin = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const API_BASE = apiOrigin.endsWith("/api/v1")
  ? apiOrigin
  : `${apiOrigin}/api/v1`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isBranch = (
  value: unknown,
): value is NonNullable<TrackedParcel["originBranch"]> =>
  isRecord(value) &&
  (value.name === undefined || typeof value.name === "string") &&
  (value.branchCode === undefined || typeof value.branchCode === "string") &&
  (value.district === undefined || typeof value.district === "string");

const isTrackedParcel = (value: unknown): value is TrackedParcel =>
  isRecord(value) &&
  typeof value.trackingId === "string" &&
  typeof value.status === "string" &&
  (value.originBranch == null || isBranch(value.originBranch)) &&
  (value.destinationBranch == null || isBranch(value.destinationBranch)) &&
  Array.isArray(value.timeline) &&
  value.timeline.every(
    (step) =>
      isRecord(step) &&
      typeof step.status === "string" &&
      typeof step.updatedAt === "string",
  );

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

function TrackParcelContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [trackingInput, setTrackingInput] = useState(initialCode);
  const [parcel, setParcel] = useState<TrackedParcel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTracking = useCallback(async (codeToSearch: string) => {
    const cleanCode = codeToSearch.trim().toUpperCase();
    if (!cleanCode) {
      setError("Please enter a valid tracking ID.");
      return;
    }

    setLoading(true);
    setError(null);
    setParcel(null);

    try {
      const res = await fetch(
        `${API_BASE}/parcels/track/${encodeURIComponent(cleanCode)}`,
        { credentials: "include" },
      );
      const body: unknown = await res.json().catch(() => null);
      const message =
        isRecord(body) && typeof body.message === "string"
          ? body.message
          : undefined;
      if (!res.ok) {
        throw new Error(message || "No parcel found with this tracking ID");
      }
      if (!isRecord(body) || !isTrackedParcel(body.data)) {
        throw new Error("The server returned invalid tracking details");
      }
      setParcel(body.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to track parcel");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      setTrackingInput(initialCode);
      fetchTracking(initialCode);
    }
  }, [initialCode, fetchTracking]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    fetchTracking(trackingInput);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-5xl space-y-6"
    >
      {/* Header */}
      <motion.div variants={cardVariants}>
        <h1 className="text-2xl font-bold text-[#172B4D]">Track Parcel</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your ParcelPro tracking ID to see real-time shipment status and
          delivery timeline.
        </p>
      </motion.div>

      {/* Search Form */}
      <motion.form
        variants={cardVariants}
        onSubmit={handleSearch}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row"
      >
        <div className="relative flex-1">
          <SearchCheck className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="Enter your tracking ID"
            maxLength={40}
            required
            aria-label="Parcel tracking ID"
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 font-mono text-sm uppercase focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#0F766E] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
        >
          {loading ? "Tracking..." : "Track Now"}
        </motion.button>
      </motion.form>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Result Section */}
      {parcel && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {/* Left: Shipment Details */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Tracking Code
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-[#172B4D]">
                {parcel.trackingId}
              </p>
              <span
                className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadge(
                  parcel.status,
                )}`}
              >
                {parcel.status.replaceAll("_", " ")}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Route</p>
                <p className="font-medium text-slate-800">
                  {parcel.originBranch?.name || "Origin"} (
                  {parcel.originBranch?.branchCode || "—"}) →{" "}
                  {parcel.destinationBranch?.name || "Destination"} (
                  {parcel.destinationBranch?.branchCode || "—"})
                </p>
              </div>
            </div>
          </div>

          {/* Right: Timeline */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Truck className="h-4 w-4 text-[#0F766E]" />
              <h2 className="text-base font-semibold text-[#172B4D]">
                Shipment Timeline
              </h2>
            </div>

            {parcel.timeline && parcel.timeline.length > 0 ? (
              <ol className="relative ml-3 space-y-6 border-l-2 border-slate-200">
                {[...parcel.timeline].reverse().map((step, idx) => {
                  const isLatest = idx === 0;
                  return (
                    <li key={`${step.status}-${idx}`} className="ml-6">
                      <span
                        className={`absolute -left-[11px] flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white ${
                          isLatest
                            ? "bg-[#0F766E] text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {step.status === "delivered" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : step.status === "cancelled" ||
                          step.status === "failed" ? (
                          <XCircle className="h-3 w-3" />
                        ) : isLatest ? (
                          <MapPin className="h-3 w-3" />
                        ) : (
                          <Package className="h-3 w-3" />
                        )}
                      </span>

                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-semibold capitalize text-[#172B4D]">
                          {step.status.replaceAll("_", " ")}
                        </p>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {new Date(step.updatedAt).toLocaleString()}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-sm text-slate-500">
                No tracking updates available yet.
              </p>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function CustomerTrackParcelPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Loading tracker...</div>
      }
    >
      <TrackParcelContent />
    </Suspense>
  );
}
