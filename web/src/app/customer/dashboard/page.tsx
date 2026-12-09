import RoleGuard from "@/components/auth/RoleGuard";


export default function CustomerDashboardPage() {
  return (
    <RoleGuard requiredRole="customer">
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14">
        <h1 className="text-3xl font-bold text-[#172B4D]">
          Customer dashboard
        </h1>
        <p className="mt-3 text-slate-600">
          Your account is ready. Parcel and payment tools will appear here.
        </p>
        <div className="mt-6">
         
        </div>
      </main>
    </RoleGuard>
  );
}
