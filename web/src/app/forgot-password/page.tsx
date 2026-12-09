import { ForgotPasswordForm } from "@/components/auth/AuthForms";

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-[#172B4D]">Forgot password?</h1>
        <p className="mt-2 mb-7 text-sm text-slate-600">
          Enter your email address and we will send a reset link.
        </p>
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
