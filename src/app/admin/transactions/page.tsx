
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import {
  Receipt,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

interface Transaction {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId?: string;
  stripeSubscriptionId?: string;
  status: string;
  createdAt: string;
  vendor?: {
    name?: string;
    email?: string;
    businessName?: string;
  };
}

export default function AdminTransactionsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const role = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (isPending || role !== "admin") return;

    let cancelled = false;

    const loadTransactions = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        const response = await fetch(
          `${API_URL}/admin/transactions`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load transactions");
        }

        const data = await response.json();

        if (!cancelled) {
          setTransactions(data);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          toast.error("Could not load transactions");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadTransactions();

    return () => {
      cancelled = true;
    };
  }, [isPending, role]);

  if (isPending || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold">Loading transactions...</p>
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500 font-semibold">
          Unauthorized Access
        </p>
      </div>
    );
  }

  const totalTransactions = transactions.length;

  const paidTransactions = transactions.filter(
    (item) => item.status === "paid"
  ).length;

  const pendingTransactions = transactions.filter(
    (item) => item.status === "pending"
  ).length;

  const totalRevenue = transactions
    .filter((item) => item.status === "paid")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-[#111318] px-4 py-10">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Transaction Management
          </h1>

          <p className="text-gray-500 mt-2">
            Monitor all vendor subscription transactions.
          </p>
        </div>

        {/* Statistics */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

          <div className="bg-white dark:bg-[#1c2028] p-6 rounded-xl shadow-sm">
            <Receipt className="text-orange-500 mb-3" size={28} />
            <p className="text-gray-500 text-sm">Total Transactions</p>
            <h2 className="text-2xl font-bold dark:text-white mt-1">
              {totalTransactions}
            </h2>
          </div>

          <div className="bg-white dark:bg-[#1c2028] p-6 rounded-xl shadow-sm">
            <CheckCircle className="text-green-500 mb-3" size={28} />
            <p className="text-gray-500 text-sm">Paid Transactions</p>
            <h2 className="text-2xl font-bold dark:text-white mt-1">
              {paidTransactions}
            </h2>
          </div>

          <div className="bg-white dark:bg-[#1c2028] p-6 rounded-xl shadow-sm">
            <Clock className="text-yellow-500 mb-3" size={28} />
            <p className="text-gray-500 text-sm">Pending Transactions</p>
            <h2 className="text-2xl font-bold dark:text-white mt-1">
              {pendingTransactions}
            </h2>
          </div>

          <div className="bg-white dark:bg-[#1c2028] p-6 rounded-xl shadow-sm">
            <DollarSign className="text-blue-500 mb-3" size={28} />
            <p className="text-gray-500 text-sm">Total Revenue</p>
            <h2 className="text-2xl font-bold dark:text-white mt-1">
              {totalRevenue} BDT
            </h2>
          </div>

        </div>

        {/* Transaction List */}

        <div className="bg-white dark:bg-[#1c2028] rounded-xl shadow-sm overflow-hidden">

          <div className="p-6 border-b dark:border-gray-700">
            <h2 className="text-xl font-bold dark:text-white">
              All Transactions
            </h2>
          </div>

          {transactions.length === 0 ? (
            <div className="py-16 text-center">
              <Receipt
                size={45}
                className="mx-auto text-gray-400 mb-4"
              />
              <h3 className="text-lg font-semibold dark:text-white">
                No Transactions Yet
              </h3>
              <p className="text-gray-500 mt-2">
                Vendor payment records will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead className="bg-gray-100 dark:bg-[#252a34]">
                  <tr className="text-sm text-gray-600 dark:text-gray-300">
                    <th className="p-4">Vendor</th>
                    <th className="p-4">Plan</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((item) => (
                    <tr
                      key={item._id}
                      className="border-t dark:border-gray-700 text-sm"
                    >
                      <td className="p-4">
                        <p className="font-semibold dark:text-white">
                          {item.vendor?.businessName ||
                            item.vendor?.name ||
                            "Unknown Vendor"}
                        </p>
                        <p className="text-gray-500">
                          {item.vendor?.email || "No email"}
                        </p>
                      </td>

                      <td className="p-4 dark:text-white capitalize">
                        {item.plan || "Premium"}
                      </td>

                      <td className="p-4 font-semibold dark:text-white">
                        {item.amount} {item.currency?.toUpperCase()}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            item.status === "paid"
                              ? "bg-green-100 text-green-700"
                              : item.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="p-4 text-gray-500 dark:text-gray-300">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </div>

      </div>
    </main>
  );
}
