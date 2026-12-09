import { LoginForm } from "@/components/auth/AuthForms";

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-800">
          Welcome back
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[#172B4D]">Sign in</h1>
        <p className="mt-2 mb-7 text-sm text-slate-600">
          Sign in to manage your ParcelPro account.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
