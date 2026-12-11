"use client";

import { motion } from "framer-motion";
import { CheckCircle2, PackagePlus, Sparkles } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";

interface BranchItem {
  _id: string;
  name: string;
  branchCode: string;
  district: string;
  area?: string;
  status: "active" | "inactive";
}

interface CreatedParcel {
  trackingId: string;
  deliveryFee: number;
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

const isBranchItem = (value: unknown): value is BranchItem =>
  isRecord(value) &&
  typeof value._id === "string" &&
  typeof value.name === "string" &&
  typeof value.branchCode === "string" &&
  typeof value.district === "string" &&
  (value.status === "active" || value.status === "inactive");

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
  const [createdParcel, setCreatedParcel] = useState<CreatedParcel | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      setLoadingBranches(true);
      try {
        const branchesRes = await fetch(`${API_BASE}/branches`, {
          credentials: "include",
        });
        const branchesData = await readResponse(branchesRes);
        if (!isRecord(branchesData) || !Array.isArray(branchesData.data)) {
          throw new Error("The server returned an invalid branches response");
        }
        if (!branchesData.data.every(isBranchItem)) {
          throw new Error("The server returned invalid branch details");
        }
        const branchList = branchesData.data.filter(
          (branch) => branch.status === "active",
        );
        if (!active) return;
        setBranches(branchList);
        if (branchList.length > 0) {
          setOriginBranch(branchList[0]._id);
          if (branchList.length > 1) {
            setDestinationBranch(branchList[1]._id);
          } else {
            setDestinationBranch(branchList[0]._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load branches.",
          );
        }
      } finally {
        if (active) setLoadingBranches(false);
      }

      try {
        const sessionRes = await fetch(`${API_BASE}/auth/get-session`, {
          credentials: "include",
        });
        const sessionData = await readResponse(sessionRes);
        if (!active || !isRecord(sessionData) || !isRecord(sessionData.user)) {
          return;
        }
        setSenderName(
          typeof sessionData.user.name === "string"
            ? sessionData.user.name.slice(0, 100)
            : "",
        );
        setSenderPhone(
          typeof sessionData.user.phone === "string"
            ? sessionData.user.phone.replace(/\D/g, "").slice(0, 15)
            : "",
        );
      } catch {
        if (active) {
          setError(
            (current) =>
              current ??
              "Profile details could not be loaded. Enter sender details manually.",
          );
        }
      }
    };

    void loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const pricingSummary = useMemo(() => {
    const origin = branches.find((b) => b._id === originBranch);
    const destination = branches.find((b) => b._id === destinationBranch);
    const weight = Number(weightKg);
    const parsedWeight = Number.isFinite(weight) && weight > 0 ? weight : 1;

    const hasBranches = Boolean(origin && destination);
    const isSameDistrict =
      origin?.district.trim().toLowerCase() ===
      destination?.district.trim().toLowerCase();
    const baseCharge = !hasBranches ? 0 : isSameDistrict ? 60 : 120;
    const extraKg = Math.max(0, Math.ceil(parsedWeight) - 1);
    const extraWeightCharge = extraKg * 20;
    const totalFee = baseCharge + extraWeightCharge;

    return {
      zoneLabel: !hasBranches
        ? "Select branches"
        : isSameDistrict
          ? "Within same district"
          : "Cross-district",
      baseCharge,
      extraKg,
      extraWeightCharge,
      totalFee,
    };
  }, [branches, originBranch, destinationBranch, weightKg]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setCreatedParcel(null);

    if (
      !senderName.trim() ||
      !senderPhone.trim() ||
      !receiverName.trim() ||
      !receiverPhone.trim() ||
      !receiverAddress.trim()
    ) {
      setError("Complete all required sender and receiver fields.");
      return;
    }

    if (
      !originBranch ||
      !destinationBranch ||
      !branches.some((branch) => branch._id === originBranch) ||
      !branches.some((branch) => branch._id === destinationBranch)
    ) {
      setError("Please select both origin and destination branches.");
      return;
    }

    const parsedWeight = Number(weightKg);
    const parsedCodAmount = Number(codAmount);
    if (
      !Number.isFinite(parsedWeight) ||
      parsedWeight < 0.1 ||
      parsedWeight > 100
    ) {
      setError("Weight must be between 0.1 and 100 kg.");
      return;
    }
    if (
      paymentMethod === "cod" &&
      (!Number.isFinite(parsedCodAmount) || parsedCodAmount < 0)
    ) {
      setError("COD amount must be zero or greater.");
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
          weightKg: parsedWeight,
          paymentMethod,
          codAmount: paymentMethod === "cod" ? parsedCodAmount : 0,
          note: note.trim() || undefined,
        }),
      });

      const body = await readResponse(res);
      if (
        !isRecord(body) ||
        !isRecord(body.data) ||
        typeof body.data.trackingId !== "string" ||
        typeof body.data.deliveryFee !== "number"
      ) {
        throw new Error("The server returned an invalid booking response");
      }

      setCreatedParcel({
        trackingId: body.data.trackingId,
        deliveryFee: body.data.deliveryFee,
      });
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
            href="/customer/dashboard"
            className="inline-block rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back to Dashboard →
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
              href="/customer/dashboard"
              className="rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-medium text-white hover:opacity-95"
            >
              Go to Dashboard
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
                <label
                  htmlFor="sender-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Sender Name *
                </label>
                <input
                  id="sender-name"
                  type="text"
                  required
                  maxLength={100}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter sender full name"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sender-phone"
                  className="block text-xs font-medium text-slate-700"
                >
                  Sender Phone *
                </label>
                <input
                  id="sender-phone"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10,15}"
                  maxLength={15}
                  required
                  value={senderPhone}
                  onChange={(e) =>
                    setSenderPhone(e.target.value.replace(/\D/g, ""))
                  }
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
                <label
                  htmlFor="receiver-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Receiver Name *
                </label>
                <input
                  id="receiver-name"
                  type="text"
                  required
                  maxLength={100}
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Enter receiver full name"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="receiver-phone"
                  className="block text-xs font-medium text-slate-700"
                >
                  Receiver Phone *
                </label>
                <input
                  id="receiver-phone"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10,15}"
                  maxLength={15}
                  required
                  value={receiverPhone}
                  onChange={(e) =>
                    setReceiverPhone(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="01XXXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="receiver-address"
                className="block text-xs font-medium text-slate-700"
              >
                Delivery Address *
              </label>
              <input
                id="receiver-address"
                type="text"
                required
                maxLength={250}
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
                <label
                  htmlFor="origin-branch"
                  className="block text-xs font-medium text-slate-700"
                >
                  Origin Branch *
                </label>
                <select
                  id="origin-branch"
                  required
                  disabled={loadingBranches || branches.length === 0}
                  value={originBranch}
                  onChange={(e) => setOriginBranch(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="" disabled>
                    {loadingBranches ? "Loading branches..." : "Select branch"}
                  </option>
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.branchCode}) — {b.district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="destination-branch"
                  className="block text-xs font-medium text-slate-700"
                >
                  Destination Branch *
                </label>
                <select
                  id="destination-branch"
                  required
                  disabled={loadingBranches || branches.length === 0}
                  value={destinationBranch}
                  onChange={(e) => setDestinationBranch(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="" disabled>
                    {loadingBranches ? "Loading branches..." : "Select branch"}
                  </option>
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.branchCode}) — {b.district}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!loadingBranches && branches.length === 0 && (
              <div
                aria-live="polite"
                className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                No active branches are available for parcel booking right now.
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="parcel-type"
                  className="block text-xs font-medium text-slate-700"
                >
                  Parcel Type *
                </label>
                <select
                  id="parcel-type"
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
                <label
                  htmlFor="weight-kg"
                  className="block text-xs font-medium text-slate-700"
                >
                  Weight (KG) *
                </label>
                <input
                  id="weight-kg"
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
                <label
                  htmlFor="payment-method"
                  className="block text-xs font-medium text-slate-700"
                >
                  Payment Method *
                </label>
                <select
                  id="payment-method"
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
                <label
                  htmlFor="cod-amount"
                  className="block text-xs font-medium text-slate-700"
                >
                  COD Collection Amount (৳)
                </label>
                <input
                  id="cod-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={codAmount}
                  onChange={(e) => setCodAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="delivery-note"
                className="block text-xs font-medium text-slate-700"
              >
                Delivery Note (Optional)
              </label>
              <textarea
                id="delivery-note"
                rows={2}
                maxLength={300}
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
            disabled={submitting || loadingBranches || branches.length === 0}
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
            <p className="mt-1">• Same district: ৳60 (base)</p>
            <p>• Cross-district: ৳120 (base)</p>
            <p>• Extra weight: +৳20 per additional kg</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
