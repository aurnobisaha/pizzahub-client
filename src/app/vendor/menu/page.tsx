"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { Pizza, Pencil, Trash2, Power, X, Save } from "lucide-react";

type MenuItem = {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function VendorMenuPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const hasSession = !!session;

  async function getToken() {
    const result = await authClient.token();
    return result.data?.token;
  }

  useEffect(() => {
    if (isPending) return;

    if (!hasSession) {
      router.push("/login");
      return;
    }

    if (role !== "vendor") {
      router.push("/");
      return;
    }

    let cancelled = false;

    async function loadItems() {
      try {
        const result = await authClient.token();
        const token = result.data?.token;

        if (!token) return;

        const response = await fetch(`${API_URL}/vendor/menu`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to load menu items.");
        }

        const data = await response.json();

        if (!cancelled) setItems(data);
      } catch {
        if (!cancelled) toast.error("Could not load your menu.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, [isPending, hasSession, role, router, refreshKey]);

  async function updateItem(
    item: MenuItem,
    changes: Partial<MenuItem>
  ) {
    try {
      const token = await getToken();

      const response = await fetch(`${API_URL}/menu/${item._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(changes),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed.");
      }

      toast.success("Menu item updated!");
      setEditingItem(null);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Update failed."
      );
    }
  }

  async function deleteItem(id: string) {
    if (!window.confirm("Are you sure you want to delete this pizza?")) {
      return;
    }

    try {
      const token = await getToken();

      const response = await fetch(`${API_URL}/menu/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      toast.success("Menu item deleted!");
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Delete failed."
      );
    }
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingItem) return;

    setSaving(true);

    await updateItem(editingItem, {
      itemName: editingItem.itemName,
      category: editingItem.category,
      description: editingItem.description,
      price: Number(editingItem.price),
      location: editingItem.location,
    });

    setSaving(false);
  }

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50 text-lg font-semibold text-orange-600">
        Loading your menu...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Vendor Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            My Menu
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your pizza items, availability and details.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Items", value: items.length },
            {
              label: "Approved",
              value: items.filter((i) => i.status === "approved").length,
            },
            {
              label: "Pending",
              value: items.filter((i) => i.status === "pending").length,
            },
            {
              label: "Rejected",
              value: items.filter((i) => i.status === "rejected").length,
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-orange-600">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-white px-5 py-20 text-center shadow-sm">
            <Pizza size={55} className="mx-auto text-orange-400" />
            <h2 className="mt-4 text-2xl font-bold text-gray-800">
              No Menu Items Yet
            </h2>
            <p className="mt-2 text-gray-500">
              Add your first pizza to get started.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div className="relative flex h-52 items-center justify-center bg-orange-100">
                  {item.images?.length > 0 ? (
                    <Image
                      src={item.images[0]}
                      alt={item.itemName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <Pizza size={60} className="text-orange-400" />
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase text-orange-600">
                      {item.category}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : item.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-bold text-gray-900">
                    {item.itemName}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                    {item.description}
                  </p>

                  <p className="mt-3 text-xl font-bold text-orange-600">
                    ৳{item.price}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {item.location}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => setEditingItem({ ...item })}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        updateItem(item, { isActive: !item.isActive })
                      }
                      disabled={item.status !== "approved"}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gray-800 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Power size={16} />
                      {item.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      onClick={() => deleteItem(item._id)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Edit Menu Item
              </h2>

              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <input
                required
                value={editingItem.itemName}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    itemName: e.target.value,
                  })
                }
                placeholder="Pizza name"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-800 outline-none focus:border-orange-500"
              />

              <input
                required
                value={editingItem.category}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    category: e.target.value,
                  })
                }
                placeholder="Category"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-800 outline-none focus:border-orange-500"
              />

              <textarea
                required
                rows={3}
                value={editingItem.description}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    description: e.target.value,
                  })
                }
                placeholder="Description"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-800 outline-none focus:border-orange-500"
              />

              <input
                required
                type="number"
                min="1"
                value={editingItem.price}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    price: Number(e.target.value),
                  })
                }
                placeholder="Price"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-800 outline-none focus:border-orange-500"
              />

              <input
                required
                value={editingItem.location}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    location: e.target.value,
                  })
                }
                placeholder="Location"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-gray-800 outline-none focus:border-orange-500"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}