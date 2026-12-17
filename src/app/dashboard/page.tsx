
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Package, Pizza } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Order = {
  _id: string;
  itemName: string;
  price: number;
  deliveryDate: string;
  deliveryAddress: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  createdAt: string;
};

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.push("/login");
      return;
    }

    if (session.user.role !== "customer") {
      router.push("/");
      return;
    }

    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (!token) {
          throw new Error("Authentication token not found.");
        }

        const response = await fetch(`${API_URL}/customer/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not load your orders.");
        }

        const data = await response.json();

        setOrders(Array.isArray(data) ? data : data.orders || []);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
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

  if (isPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-orange-600">Loading dashboard...</p>
      </main>
    );
  }

  if (session.user.role !== "customer") {
    return null;
  }

  const getStatusStyle = (status: Order["status"]) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="font-semibold text-orange-600">
            CUSTOMER DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Welcome, {session.user.name}!
          </h1>

          <p className="mt-3 text-gray-600">
            View your orders and check their current status.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-gray-600">Total Orders</p>
              <Package className="text-orange-600" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-gray-900">
              {orders.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-gray-600">Pending Orders</p>
              <CalendarDays className="text-orange-600" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-gray-900">
              {orders.filter((order) => order.status === "pending").length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-gray-600">Accepted Orders</p>
              <Pizza className="text-orange-600" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-gray-900">
              {orders.filter((order) => order.status === "accepted").length}
            </h2>
          </div>
        </div>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            My Orders
          </h2>

          {loading ? (
            <p className="py-10 text-center text-orange-600">
              Loading your orders...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-red-600">{error}</p>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <Pizza size={45} className="mx-auto text-orange-400" />
              <p className="mt-4 font-semibold text-gray-800">
                You have not placed any orders yet.
              </p>
              <button
                onClick={() => router.push("/menu")}
                className="mt-5 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {order.itemName}
                      </h3>
                      <p className="mt-2 font-semibold text-orange-600">
                        ৳{order.price}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={17} className="text-orange-600" />
                      Delivery: {new Date(order.deliveryDate).toLocaleDateString()}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={17} className="text-orange-600" />
                      {order.deliveryAddress}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
