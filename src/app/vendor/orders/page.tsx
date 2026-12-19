
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Package, Clock, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

type VendorOrder = {
  _id: string;
  itemName: string;
  price: number;
  customerName: string;
  customerEmail: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  createdAt: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function VendorOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "vendor") {
      router.replace("/");
      return;
    }

    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Please login again");
        }

        const response = await fetch(`${API_URL}/vendor/orders`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load orders");
        }

        setOrders(result);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          toast.error(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => controller.abort();
  }, [session, isPending, router]);

  const updateOrder = async (
    id: string,
    status: "accepted" | "rejected"
  ) => {
    setUpdatingId(id);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please login again");
      }

      const response = await fetch(`${API_URL}/vendor/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update order");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === id ? { ...order, status } : order
        )
      );

      toast.success(`Order ${status} successfully`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-lg font-semibold text-orange-600">
          Loading orders...
        </p>
      </div>
    );
  }

  if (!session?.user || session.user.role !== "vendor") {
    return null;
  }

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const acceptedCount = orders.filter(
    (order) => order.status === "accepted"
  ).length;

  const rejectedCount = orders.filter(
    (order) => order.status === "rejected"
  ).length;

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Vendor Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Customer Orders
          </h1>

          <p className="mt-2 text-gray-600">
            Manage orders placed for your pizzas.
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <Clock className="text-orange-600" size={28} />
            <p className="mt-3 text-sm text-gray-500">Pending Orders</p>
            <p className="text-3xl font-extrabold text-gray-900">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <Check className="text-green-600" size={28} />
            <p className="mt-3 text-sm text-gray-500">Accepted Orders</p>
            <p className="text-3xl font-extrabold text-gray-900">
              {acceptedCount}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <X className="text-red-500" size={28} />
            <p className="mt-3 text-sm text-gray-500">Rejected Orders</p>
            <p className="text-3xl font-extrabold text-gray-900">
              {rejectedCount}
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <Package size={55} className="mx-auto text-orange-400" />

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              No Orders Yet
            </h2>

            <p className="mt-2 text-gray-500">
              Customer orders for your pizzas will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {order.itemName}
                    </h2>

                    <p className="mt-1 text-2xl font-extrabold text-orange-600">
                      ৳{order.price}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${
                      order.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : order.status === "accepted"
                        ? "bg-green-100 text-green-700"
                        : order.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-gray-500">Customer</p>
                    <p className="mt-1 font-semibold text-gray-800">
                      {order.customerName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {order.customerEmail}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Delivery Date</p>
                    <p className="mt-1 font-semibold text-gray-800">
                      {order.deliveryDate}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Delivery Address</p>
                    <p className="mt-1 flex items-start gap-2 font-medium text-gray-800">
                      <MapPin size={18} className="mt-1 shrink-0 text-orange-600" />
                      {order.deliveryAddress}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Customer Message</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {order.message || "No special instructions"}
                    </p>
                  </div>
                </div>

                {order.status === "pending" && (
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                    <button
                      onClick={() => updateOrder(order._id, "accepted")}
                      disabled={updatingId === order._id}
                      className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                    >
                      <Check size={18} />
                      {updatingId === order._id ? "Updating..." : "Accept Order"}
                    </button>

                    <button
                      onClick={() => updateOrder(order._id, "rejected")}
                      disabled={updatingId === order._id}
                      className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      <X size={18} />
                      Reject Order
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
