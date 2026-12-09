"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  API_URL,
  authClient,
  getDashboardPath,
  type UserRole,
} from "@/lib/auth";

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15";
const buttonClass =
  "w-full rounded-lg bg-[#0F766E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60";

const GooglePlaceholder = () => (
  <button
    type="button"
    disabled
    className="w-full cursor-not-allowed rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-500"
  >
    Continue with Google <span className="font-normal">(Coming soon)</span>
  </button>
);

const FormMessage = ({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) => (
  <>
    {error && (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    )}
    {message && <output className="text-sm text-teal-800">{message}</output>}
  </>
);

async function getSignedInRole(): Promise<UserRole> {
  const response = await fetch(`${API_URL}/users/me`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error("Unable to verify your account");
  const result = (await response.json()) as {
    data?: { role?: UserRole };
  };
  if (
    result.data?.role !== "customer" &&
    result.data?.role !== "operator" &&
    result.data?.role !== "admin"
  ) {
    throw new Error("Your account has an invalid role");
  }
  return result.data.role;
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message);
      router.replace(getDashboardPath(await getSignedInRole()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-medium text-slate-700">
        Email
        <input
          className={fieldClass}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Password
        <input
          className={fieldClass}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      <div className="-mt-2 text-right">
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-teal-800 hover:underline"
        >
          Forgot password?
        </Link>
      </div>
      <FormMessage error={error} />
      <button className={buttonClass} type="submit" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
      <div className="relative py-1 text-center text-xs text-slate-400">
        <span className="bg-white px-2">OR</span>
      </div>
      <GooglePlaceholder />
      <p className="text-center text-sm text-slate-600">
        New to ParcelPro?{" "}
        <Link
          href="/register"
          className="font-semibold text-teal-800 hover:underline"
        >
          Create a customer account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await authClient.signUp.email({ name, email, password });
      if (result.error) throw new Error(result.error.message);
      router.replace("/customer/dashboard");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create account",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-medium text-slate-700">
        Full name
        <input
          className={fieldClass}
          type="text"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Email
        <input
          className={fieldClass}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Password
        <input
          className={fieldClass}
          type="password"
          autoComplete="new-password"
          minLength={12}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <span className="mt-1 block text-xs font-normal text-slate-500">
          Use at least 12 characters.
        </span>
      </label>
      <FormMessage error={error} />
      <button className={buttonClass} type="submit" disabled={pending}>
        {pending ? "Creating account..." : "Create customer account"}
      </button>
      <GooglePlaceholder />
      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-teal-800 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) throw new Error(result.error.message);
      setMessage("If the account exists, a password reset link has been sent.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to request a reset",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-medium text-slate-700">
        Email
        <input
          className={fieldClass}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <FormMessage error={error} message={message} />
      <button className={buttonClass} type="submit" disabled={pending}>
        {pending ? "Sending..." : "Send reset link"}
      </button>
      <p className="text-center text-sm text-slate-600">
        <Link
          href="/login"
          className="font-semibold text-teal-800 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    try {
      if (!token)
        throw new Error("This password reset link is invalid or expired");
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (result.error) throw new Error(result.error.message);
      setMessage("Your password has been updated. You can now sign in.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to reset password",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-medium text-slate-700">
        New password
        <input
          className={fieldClass}
          type="password"
          autoComplete="new-password"
          minLength={12}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      <FormMessage error={error} message={message} />
      <button className={buttonClass} type="submit" disabled={pending}>
        {pending ? "Updating..." : "Update password"}
      </button>
      {message && (
        <p className="text-center text-sm">
          <Link
            href="/login"
            className="font-semibold text-teal-800 hover:underline"
          >
            Go to sign in
          </Link>
        </p>
      )}
    </form>
  );
}
