import RoleGuard from "@/components/auth/RoleGuard";
import SignOutButton from "@/components/auth/SignOutButton";

export default function OperatorDashboardPage() {
  return (
    <RoleGuard requiredRole="operator">
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14">
        <h1 className="text-3xl font-bold text-[#172B4D]">
          Branch operator dashboard
        </h1>
        <p className="mt-3 text-slate-600">
          Operator access is restricted to the assigned active branch.
        </p>
        <div className="mt-6">
          <SignOutButton />
        </div>
      </main>
    </RoleGuard>
  );
}
