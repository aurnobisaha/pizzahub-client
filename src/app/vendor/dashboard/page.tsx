
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Pizza,
  CheckCircle,
  Clock,
  XCircle,
  Utensils,
  PlusCircle,
  ClipboardList,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

type MenuItem = {
  _id: string;
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
};

export default function VendorDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.push("/login");
      return;
    }

    if (session.user.role !== "vendor") {
      router.push("/");
      return;
    }

    let cancelled = false;

    async function loadDashboard() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found.");
        }

        const response = await fetch(`${API_URL}/vendor/menu`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to load dashboard data.");
        }

        const data = await response.json();

        if (!cancelled) {
          setItems(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load dashboard."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [session, isPending, router]);

  if (isPending || !session || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="font-semibold text-orange-600">
          Loading vendor dashboard...
        </p>
      </div>
    );
  }

  if (session.user.role !== "vendor") return null;

  const approved = items.filter(
    (item) => item.status === "approved"
  ).length;

  const pending = items.filter(
    (item) => item.status === "pending"
  ).length;

  const rejected = items.filter(
    (item) => item.status === "rejected"
  ).length;

  const activeItems = items.filter(
    (item) => item.status === "approved" && item.isActive
  ).length;

  const stats = [
    {
      label: "Total Menu Items",
      value: items.length,
      icon: Pizza,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
    {
      label: "Approved Items",
      value: approved,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "Pending Approval",
      value: pending,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
    {
      label: "Rejected Items",
      value: rejected,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-100",
    },
  ];

  const chartData = [
    { name: "Approved", items: approved },
    { name: "Pending", items: pending },
    { name: "Rejected", items: rejected },
  ];

  return (
    <DashboardLayout role="vendor">
      <div>
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Vendor Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
            Welcome, {session.user.name}!
          </h1>

          <p className="mt-3 text-gray-600">
            Manage your pizza menu and keep track of your business.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">{stat.label}</p>

                  <div className={`rounded-lg p-3 ${stat.bg}`}>
                    <Icon className={stat.color} size={22} />
                  </div>
                </div>

                <h2 className="mt-4 text-3xl font-bold text-gray-900">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        <section className="mb-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold text-gray-900">
            Menu Status Overview
          </h2>

          <p className="mb-6 text-sm text-gray-600">
            Overview of your approved, pending and rejected menu items.
          </p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="items"
                  name="Menu Items"
                  fill="#ea580c"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="mb-8 rounded-xl border border-orange-100 bg-orange-50 p-6">
          <div className="flex items-center gap-3">
            <Utensils className="text-orange-600" size={25} />

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Active Menu Items
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                Your approved and currently available pizza items.
              </p>
            </div>
          </div>

          <p className="mt-4 text-3xl font-extrabold text-orange-600">
            {activeItems}
          </p>
        </div>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Quick Actions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              onClick={() => router.push("/vendor/add-menu")}
              className="flex items-center justify-center gap-3 rounded-xl bg-orange-600 px-5 py-4 font-semibold text-white transition hover:bg-orange-700"
            >
              <PlusCircle size={20} />
              Add New Pizza
            </button>

            <button
              onClick={() => router.push("/vendor/menu")}
              className="flex items-center justify-center gap-3 rounded-xl border border-orange-200 bg-orange-50 px-5 py-4 font-semibold text-orange-700 transition hover:bg-orange-100"
            >
              <Pizza size={20} />
              Manage My Menu
            </button>

            <button
              onClick={() => router.push("/vendor/orders")}
              className="flex items-center justify-center gap-3 rounded-xl border border-gray-200 px-5 py-4 font-semibold text-gray-700 transition hover:bg-gray-50 sm:col-span-2"
            >
              <ClipboardList size={20} />
              Manage Customer Orders
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
