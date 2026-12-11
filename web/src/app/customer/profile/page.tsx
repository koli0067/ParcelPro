"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Mail,
  PackagePlus,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";

interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "operator" | "admin";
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

const isCustomerProfile = (value: unknown): value is CustomerProfile =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.email === "string" &&
  (value.role === "customer" ||
    value.role === "operator" ||
    value.role === "admin") &&
  typeof value.status === "string";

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

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/users/me`, {
        credentials: "include",
      });
      const body = await readResponse(res);
      if (!isRecord(body) || !isCustomerProfile(body.data)) {
        throw new Error("The server returned an invalid profile response");
      }
      const currentUser = body.data;
      setProfile(currentUser);
      setName(currentUser.name);
      setPhone(currentUser.phone || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleUpdateProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2 || cleanName.length > 100) {
      setError("Name must be between 2 and 100 characters.");
      setSaving(false);
      return;
    }
    if (cleanPhone.length > 30) {
      setError("Phone number must be 30 characters or fewer.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/users/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
        }),
      });

      const body = await readResponse(res);
      if (!isRecord(body) || !isCustomerProfile(body.data)) {
        throw new Error("The server returned an invalid profile response");
      }

      setProfile(body.data);
      setName(body.data.name);
      setPhone(body.data.phone || "");
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-5xl space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={cardVariants}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#172B4D]">My Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your account details and contact information for parcel
            updates.
          </p>
        </div>

        <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
          <Link
            href="/customer/book-parcel"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:opacity-95"
          >
            <PackagePlus className="h-3.5 w-3.5" />
            <span>Book New Parcel</span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Alerts */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />
          <span>{message}</span>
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

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-xs">
          Loading profile information...
        </div>
      ) : !profile ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-xs">
          <p>Profile information could not be loaded.</p>
          <button
            type="button"
            onClick={() => void loadProfile()}
            className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Account Overview Card */}
          <motion.div
            variants={cardVariants}
            whileHover={{ y: -2, transition: { duration: 0.18 } }}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1"
          >
            <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
                <User className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-[#172B4D]">
                  {profile?.name || "Customer"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {profile?.email || "—"}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
                  <span>Role</span>
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-[#172B4D]">
                  {profile?.role || "customer"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Account Status</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-800">
                  {profile?.status || "active"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>Phone</span>
                </span>
                <span className="font-medium text-slate-800">
                  {profile?.phone || "Not set"}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right: Edit Profile Form */}
          <motion.form
            variants={cardVariants}
            onSubmit={handleUpdateProfile}
            className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-[#172B4D]">
                Edit Profile Details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Keep your name and phone number up to date for smooth parcel
                pickup and delivery.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-slate-700"
              >
                Full Name *
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={profile?.email || ""}
                  className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-500"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Email address cannot be changed.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="block text-xs font-medium text-slate-700"
              >
                Phone Number *
              </label>
              <input
                id="profile-phone"
                type="tel"
                required
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving Changes..." : "Save Changes"}</span>
            </motion.button>
          </motion.form>
        </div>
      )}
    </motion.div>
  );
}
