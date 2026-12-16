
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import toast from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: string;
}

export default function AdminPage() {
  const { data: session, isPending } = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const fetchPendingItems = useCallback(async () => {
    try {
      const result = await authClient.token();
      const token = result.data?.token;

      if (!token) {
        toast.error("Please login again");
        return;
      }

      const response = await fetch(`${API_URL}/admin/pending-menu`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load pending pizzas");
      }

      setItems(data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  async function updateMenuStatus(
    id: string,
    status: "approved" | "rejected"
  ) {
    try {
      setUpdatingId(id);

      const result = await authClient.token();
      const token = result.data?.token;

      if (!token) {
        toast.error("Please login again");
        return;
      }

      const response = await fetch(`${API_URL}/admin/menu/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update pizza");
      }

      toast.success(data.message);

      setItems((previousItems) =>
        previousItems.filter((item) => item._id !== id)
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setUpdatingId("");
    }
  }

  useEffect(() => {
    if (!isPending && session?.user?.role === "admin") {
      fetchPendingItems();
    }
  }, [isPending, session?.user?.role, fetchPendingItems]);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Please login to continue.</p>
      </div>
    );
  }

  if (session.user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-red-600">
          You are not authorized to access this page.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Admin Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
            Pending Pizza Approvals
          </h1>

          <p className="mt-2 text-gray-600">
            Review pizza submissions from vendors.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">
              No Pending Pizzas
            </h2>

            <p className="mt-2 text-gray-500">
              New vendor submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-xl bg-white shadow-sm"
              >
                {item.images?.[0] && (
                  <Image
                    src={item.images[0]}
                    alt={item.itemName}
                    width={600}
                    height={300}
                    unoptimized
                    className="h-52 w-full object-cover"
                  />
                )}

                <div className="space-y-3 p-5">
                  <h2 className="text-xl font-bold text-gray-900">
                    {item.itemName}
                  </h2>

                  <p className="text-sm text-orange-600">
                    {item.category}
                  </p>

                  <p className="text-sm text-gray-600">
                    {item.description}
                  </p>

                  <div className="flex justify-between text-sm text-gray-700">
                    <span>৳{item.price}</span>
                    <span>{item.location}</span>
                  </div>

                  <span className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                    {item.status}
                  </span>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() =>
                        updateMenuStatus(item._id, "approved")
                      }
                      disabled={updatingId === item._id}
                      className="flex-1 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        updateMenuStatus(item._id, "rejected")
                      }
                      disabled={updatingId === item._id}
                      className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

