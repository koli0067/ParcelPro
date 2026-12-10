"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, PackagePlus, Sparkles } from "lucide-react";

interface BranchItem {
  _id: string;
  name: string;
  branchCode: string;
  district: string;
  area?: string;
  status: string;
}

interface CreatedParcel {
  _id: string;
  trackingId: string;
  deliveryFee: number;
  status: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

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

export default function BookParcelPage() {
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(true);

  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [receiverAddress, setReceiverAddress] = useState("");
  const [originBranch, setOriginBranch] = useState("");
  const [destinationBranch, setDestinationBranch] = useState("");
  const [parcelType, setParcelType] = useState<
    "document" | "box" | "fragile" | "electronics" | "other"
  >("box");
  const [weightKg, setWeightKg] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [codAmount, setCodAmount] = useState("0");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdParcel, setCreatedParcel] = useState<CreatedParcel | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      setLoadingBranches(true);
      try {
        const [branchesRes, sessionRes] = await Promise.all([
          fetch(`${API_BASE}/branches`, { credentials: "include" }),
          fetch(`${API_BASE}/auth/get-session`, { credentials: "include" }),
        ]);

        const branchesData = await branchesRes.json();
        const sessionData = await sessionRes.json();

        const branchList: BranchItem[] = Array.isArray(branchesData.data)
          ? branchesData.data.filter((b: BranchItem) => b.status === "active")
          : [];

        setBranches(branchList);
        if (branchList.length > 0) {
          setOriginBranch(branchList[0]._id);
          if (branchList.length > 1) {
            setDestinationBranch(branchList[1]._id);
          } else {
            setDestinationBranch(branchList[0]._id);
          }
        }

        if (sessionData?.user) {
          setSenderName(sessionData.user.name || "");
          setSenderPhone(sessionData.user.phone || "");
        }
      } catch {
        setError("Failed to load branches.");
      } finally {
        setLoadingBranches(false);
      }
    };

    loadInitialData();
  }, []);

  const pricingSummary = useMemo(() => {
    const origin = branches.find((b) => b._id === originBranch);
    const destination = branches.find((b) => b._id === destinationBranch);
    const parsedWeight = Math.max(0.1, Number(weightKg) || 1);

    const isInsideDhaka =
      origin?.district?.trim().toLowerCase() === "dhaka" &&
      destination?.district?.trim().toLowerCase() === "dhaka";

    const baseCharge = isInsideDhaka ? 60 : 120;
    const extraKg = Math.max(0, Math.ceil(parsedWeight) - 1);
    const extraWeightCharge = extraKg * 20;
    const totalFee = baseCharge + extraWeightCharge;

    return {
      zoneLabel: isInsideDhaka ? "Inside Dhaka" : "Outside Dhaka",
      baseCharge,
      extraKg,
      extraWeightCharge,
      totalFee,
    };
  }, [branches, originBranch, destinationBranch, weightKg]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedParcel(null);

    if (!originBranch || !destinationBranch) {
      setError("Please select both origin and destination branches.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/parcels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          senderName: senderName.trim(),
          senderPhone: senderPhone.trim(),
          receiverName: receiverName.trim(),
          receiverPhone: receiverPhone.trim(),
          receiverAddress: receiverAddress.trim(),
          originBranch,
          destinationBranch,
          parcelType,
          weightKg: Number(weightKg),
          paymentMethod,
          codAmount: paymentMethod === "cod" ? Number(codAmount) || 0 : 0,
          note: note.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to book parcel");
      }

      setCreatedParcel(data.data);
      setReceiverName("");
      setReceiverPhone("");
      setReceiverAddress("");
      setWeightKg("1");
      setCodAmount("0");
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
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
          <h1 className="text-2xl font-bold text-[#172B4D]">Book a Parcel</h1>
          <p className="mt-1 text-sm text-slate-600">
            Fill in sender, receiver, and shipment details to create a new
            parcel booking.
          </p>
        </div>

        <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
          <Link
            href="/customer/dashboard/my-parcels"
            className="inline-block rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            View My Parcels →
          </Link>
        </motion.div>
      </motion.div>

      {/* Success Banner */}
      {createdParcel && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
              <div>
                <p className="text-sm font-semibold">
                  Parcel booked successfully!
                </p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Tracking ID:{" "}
                  <span className="font-mono font-bold">
                    {createdParcel.trackingId}
                  </span>{" "}
                  • Delivery Fee: ৳{createdParcel.deliveryFee}
                </p>
              </div>
            </div>
            <Link
              href="/customer/dashboard/my-parcels"
              className="rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-medium text-white hover:opacity-95"
            >
              Go to My Parcels
            </Link>
          </div>
        </motion.div>
      )}

      {/* Error Banner */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </motion.div>
      )}

      {/* Form + Summary Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Booking Form */}
        <motion.form
          variants={cardVariants}
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          {/* Sender Info */}
          <div className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-base font-semibold text-[#172B4D]">
              Sender Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Sender Name *
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter sender full name"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Sender Phone *
                </label>
                <input
                  type="text"
                  required
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Receiver Info */}
          <div className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-base font-semibold text-[#172B4D]">
              Receiver Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Receiver Name *
                </label>
                <input
                  type="text"
                  required
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Enter receiver full name"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Receiver Phone *
                </label>
                <input
                  type="text"
                  required
                  value={receiverPhone}
                  onChange={(e) => setReceiverPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Delivery Address *
              </label>
              <input
                type="text"
                required
                value={receiverAddress}
                onChange={(e) => setReceiverAddress(e.target.value)}
                placeholder="House/Road/Area/Landmark"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          {/* Route & Parcel Details */}
          <div className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-base font-semibold text-[#172B4D]">
              Route & Parcel Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Origin Branch *
                </label>
                <select
                  required
                  disabled={loadingBranches}
                  value={originBranch}
                  onChange={(e) => setOriginBranch(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.branchCode}) — {b.district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Destination Branch *
                </label>
                <select
                  required
                  disabled={loadingBranches}
                  value={destinationBranch}
                  onChange={(e) => setDestinationBranch(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.branchCode}) — {b.district}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Parcel Type *
                </label>
                <select
                  value={parcelType}
                  onChange={(e) =>
                    setParcelType(
                      e.target.value as
                        | "document"
                        | "box"
                        | "fragile"
                        | "electronics"
                        | "other",
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="box">Box</option>
                  <option value="document">Document</option>
                  <option value="fragile">Fragile</option>
                  <option value="electronics">Electronics</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Weight (KG) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="100"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Payment Method *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "cod" | "online")
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="cod">Cash on Delivery (COD)</option>
                  <option value="online">Online Payment</option>
                </select>
              </div>
            </div>

            {paymentMethod === "cod" && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  COD Collection Amount (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  value={codAmount}
                  onChange={(e) => setCodAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Delivery Note (Optional)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any handling instructions..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting || loadingBranches}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50 sm:w-auto"
          >
            <PackagePlus className="h-4 w-4" />
            <span>{submitting ? "Booking Parcel..." : "Confirm Booking"}</span>
          </motion.button>
        </motion.form>

        {/* Live Charge Summary Card */}
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -2, transition: { duration: 0.18 } }}
          className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="h-4 w-4 text-[#0F766E]" />
            <h2 className="text-base font-semibold text-[#172B4D]">
              Charge Summary
            </h2>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Zone</span>
              <span className="font-semibold text-[#172B4D]">
                {pricingSummary.zoneLabel}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Base Charge (up to 1 kg)</span>
              <span className="font-medium text-slate-800">
                ৳{pricingSummary.baseCharge}
              </span>
            </div>

            {pricingSummary.extraKg > 0 && (
              <div className="flex items-center justify-between text-slate-600">
                <span>Extra Weight (+{pricingSummary.extraKg} kg × ৳20)</span>
                <span className="font-medium text-slate-800">
                  ৳{pricingSummary.extraWeightCharge}
                </span>
              </div>
            )}

            <div className="border-t border-slate-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#172B4D]">
                  Estimated Delivery Fee
                </span>
                <span className="text-xl font-bold text-[#0F766E]">
                  ৳{pricingSummary.totalFee}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-medium text-[#172B4D]">Rate Policy:</p>
            <p className="mt-1">• Inside Dhaka: ৳60 (base)</p>
            <p>• Outside Dhaka: ৳120 (base)</p>
            <p>• Extra weight: +৳20 per additional kg</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}