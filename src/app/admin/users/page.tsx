
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Users,
  Store,
  UserRound,
  ShieldBan,
  ShieldCheck,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "customer" | "vendor";
  isBlocked?: boolean;
  businessName?: string;
  subscriptionPlan?: string;
}

export default function AdminUsersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const role = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (isPending || role !== "admin") return;

    let cancelled = false;

    async function loadUsers() {
      try {
        const result = await authClient.token();
        const token = result.data?.token;

        if (!token) {
          throw new Error("Please login again");
        }

        const response = await fetch(`${API_URL}/admin/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load users");
        }

        if (!cancelled) {
          setUsers(data);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error ? error.message : "Something went wrong"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [isPending, role]);

  async function toggleBlock(user: AdminUser) {
    try {
      setUpdatingId(user._id);

      const result = await authClient.token();
      const token = result.data?.token;

      if (!token) {
        throw new Error("Please login again");
      }

      const response = await fetch(
        `${API_URL}/admin/users/${user._id}/block`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isBlocked: !user.isBlocked,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update user");
      }

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === user._id
            ? { ...item, isBlocked: !user.isBlocked }
            : item
        )
      );

      toast.success(data.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setUpdatingId("");
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Please login to continue.
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-red-600">
        <p>You are not authorized to access this page.</p>
        <p className="font-semibold">
          Current role: {role || "undefined"}
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading users...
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

          <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold text-gray-900">
            <Users className="text-orange-600" />
            Manage Users
          </h1>

          <p className="mt-2 text-gray-600">
            View and manage all registered customers and vendors.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Users</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {users.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Customers</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {users.filter((user) => user.role === "customer").length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Vendors</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {users.filter((user) => user.role === "vendor").length}
            </h2>
          </div>
        </div>

        {users.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">
              No Users Found
            </h2>
            <p className="mt-2 text-gray-500">
              Registered customers and vendors will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <div
                key={user._id}
                className="rounded-xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name}
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                      {user.role === "vendor" ? (
                        <Store size={25} />
                      ) : (
                        <UserRound size={25} />
                      )}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-gray-900">
                      {user.name}
                    </h2>
                    <p className="truncate text-sm text-gray-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold">Role:</span>{" "}
                    <span className="capitalize">{user.role}</span>
                  </p>

                  {user.role === "vendor" && (
                    <>
                      <p>
                        <span className="font-semibold">Business:</span>{" "}
                        {user.businessName || "Not provided"}
                      </p>

                      <p>
                        <span className="font-semibold">Plan:</span>{" "}
                        <span className="capitalize">
                          {user.subscriptionPlan || "Free"}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      user.isBlocked
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {user.isBlocked ? "Blocked" : "Active"}
                  </span>

                  <button
                    onClick={() => toggleBlock(user)}
                    disabled={updatingId === user._id}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                      user.isBlocked
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {user.isBlocked ? (
                      <ShieldCheck size={16} />
                    ) : (
                      <ShieldBan size={16} />
                    )}

                    {updatingId === user._id
                      ? "Updating..."
                      : user.isBlocked
                        ? "Unblock"
                        : "Block"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
