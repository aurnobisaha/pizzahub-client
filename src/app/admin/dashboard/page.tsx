
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Pizza,
  ClipboardList,
  Receipt,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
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

interface User {
  _id: string;
}

interface MenuStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

interface Transaction {
  _id: string;
  status?: string;
  paymentStatus?: string;
}

export default function AdminDashboard() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [menuStats, setMenuStats] = useState<MenuStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const session = await authClient.getSession();
        const tokenResult = await authClient.token();

        if (!session.data?.user) {
          router.push("/login");
          return;
        }

        if (session.data.user.role !== "admin") {
          router.push("/");
          return;
        }

        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found");
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [
          usersResponse,
          menuStatsResponse,
          transactionsResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/admin/users`, { headers }),
          fetch(`${API_URL}/admin/menu-stats`, { headers }),
          fetch(`${API_URL}/admin/transactions`, { headers }),
        ]);

        if (
          !usersResponse.ok ||
          !menuStatsResponse.ok ||
          !transactionsResponse.ok
        ) {
          throw new Error("Failed to load dashboard data");
        }

        const usersData = await usersResponse.json();
        const menuStatsData = await menuStatsResponse.json();
        const transactionsData = await transactionsResponse.json();

        if (!cancelled) {
          setUsers(Array.isArray(usersData) ? usersData : []);

          setMenuStats({
            total: menuStatsData.total || 0,
            pending: menuStatsData.pending || 0,
            approved: menuStatsData.approved || 0,
            rejected: menuStatsData.rejected || 0,
          });

          setTransactions(
            Array.isArray(transactionsData) ? transactionsData : []
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          toast.error("Could not load dashboard data");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Menu",
      value: menuStats.pending,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Approved Menu",
      value: menuStats.approved,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Rejected Menu",
      value: menuStats.rejected,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Transactions",
      value: transactions.length,
      icon: Receipt,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Menu Items",
      value: menuStats.total,
      icon: Pizza,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const chartData = [
    { name: "Approved", items: menuStats.approved },
    { name: "Pending", items: menuStats.pending },
    { name: "Rejected", items: menuStats.rejected },
  ];

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-gray-400">
            Manage and monitor your PizzaHub platform.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-400">
            Loading dashboard...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-[#30343d] bg-[#15161b] p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">
                          {stat.title}
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-white">
                          {stat.value}
                        </h2>
                      </div>

                      <div className={`rounded-xl p-3 ${stat.color}`}>
                        <Icon size={25} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <section className="rounded-xl border border-[#30343d] bg-[#15161b] p-6 shadow-sm">
              <h2 className="mb-2 text-xl font-bold text-white">
                Menu Status Overview
              </h2>

              <p className="mb-6 text-sm text-gray-400">
                Overview of all menu approval statuses across PizzaHub.
              </p>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30343d" />
                    <XAxis dataKey="name" stroke="#9ca3af" />
                    <YAxis allowDecimals={false} stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#222630",
                        border: "1px solid #30343d",
                        borderRadius: "8px",
                        color: "#ffffff",
                      }}
                    />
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

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-[#30343d] bg-[#15161b] p-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-lime-400" size={25} />
                  <h2 className="text-xl font-bold text-white">
                    Admin Controls
                  </h2>
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    onClick={() => router.push("/admin")}
                    className="w-full rounded-lg border border-[#30343d] bg-[#222630] px-4 py-3 text-left font-medium text-gray-200 transition hover:border-lime-400 hover:bg-[#2b303b] hover:text-lime-400"
                  >
                    Review Pending Menu
                  </button>

                  <button
                    onClick={() => router.push("/admin/users")}
                    className="w-full rounded-lg border border-[#30343d] bg-[#222630] px-4 py-3 text-left font-medium text-gray-200 transition hover:border-lime-400 hover:bg-[#2b303b] hover:text-lime-400"
                  >
                    Manage Users
                  </button>

                  <button
                    onClick={() => router.push("/admin/transactions")}
                    className="w-full rounded-lg border border-[#30343d] bg-[#222630] px-4 py-3 text-left font-medium text-gray-200 transition hover:border-lime-400 hover:bg-[#2b303b] hover:text-lime-400"
                  >
                    View Transactions
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#30343d] bg-[#15161b] p-6">
                <div className="flex items-center gap-3">
                  <ClipboardList className="text-lime-400" size={25} />
                  <h2 className="text-xl font-bold text-white">
                    Platform Summary
                  </h2>
                </div>

                <div className="mt-6 space-y-5">
                  {[
                    {
                      label: "Pending Menu",
                      value: menuStats.pending,
                      color: "bg-yellow-500",
                    },
                    {
                      label: "Approved Menu",
                      value: menuStats.approved,
                      color: "bg-green-500",
                    },
                    {
                      label: "Rejected Menu",
                      value: menuStats.rejected,
                      color: "bg-red-500",
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-gray-400">{item.label}</span>
                        <span className="font-semibold text-white">
                          {item.value}
                        </span>
                      </div>

                      <div className="h-2 rounded-full bg-[#30343d]">
                        <div
                          className={`h-2 rounded-full ${item.color}`}
                          style={{
                            width: `${
                              menuStats.total
                                ? (item.value / menuStats.total) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
