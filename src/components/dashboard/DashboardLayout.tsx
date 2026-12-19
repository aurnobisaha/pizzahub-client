
import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  role: "customer" | "vendor" | "admin";
  children: React.ReactNode;
}

export default function DashboardLayout({
  role,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row">
      <Sidebar role={role} />

      <main className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-8">
        {children}
      </main>
    </div>
  );
}
