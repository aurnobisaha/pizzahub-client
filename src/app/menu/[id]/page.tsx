"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Pizza, ArrowLeft, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

type MenuItem = {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  vendorId: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function MenuDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const controller = new AbortController();

    async function fetchItem() {
      try {
        const response = await fetch(
          `${API_URL}/menu/${params.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Pizza not found");
        }

        const data = await response.json();
        setItem(data);
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          toast.error(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchItem();

    return () => controller.abort();
  }, [params.id, session, isPending, router]);

  const handleOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!deliveryDate || !deliveryAddress.trim()) {
      toast.error("Please provide delivery date and address");
      return;
    }

    setSubmitting(true);

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        toast.error("Please login again");
        return;
      }

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          itemId: item?._id,
          deliveryDate,
          deliveryAddress,
          message,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Order failed");
      }

      toast.success("Order placed successfully!");
      router.push("/dashboard");
      router.refresh();

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-lg font-semibold text-orange-600">
          Loading pizza details...
        </p>
      </div>
    );
  }

  if (!session?.user) return null;

  if (!item) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-orange-50 px-4">
        <Pizza size={60} className="text-orange-400" />

        <h2 className="mt-4 text-2xl font-bold text-gray-900">
          Pizza Not Found
        </h2>

        <Link
          href="/menu"
          className="mt-6 rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
        >
          Back to Menu
        </Link>
      </main>
    );
  }

  const isCustomer = session.user.role === "customer";
  const isOwnItem = session.user.id === item.vendorId;

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-gray-600 hover:text-orange-600"
        >
          <ArrowLeft size={20} />
          Back to Menu
        </Link>

        <div className="grid overflow-hidden rounded-2xl bg-white shadow-md md:grid-cols-2">
          <div className="relative flex min-h-72 items-center justify-center bg-orange-100 md:min-h-[450px]">
            {item.images?.length > 0 ? (
              <Image
                src={item.images[0]}
                alt={item.itemName}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <Pizza size={100} className="text-orange-400" />
            )}
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="font-semibold uppercase tracking-widest text-orange-600">
              {item.category}
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              {item.itemName}
            </h1>

            <p className="mt-5 leading-7 text-gray-600">
              {item.description}
            </p>

            <div className="mt-6 border-t border-gray-100 pt-6">
              <p className="text-sm text-gray-500">Price</p>

              <p className="mt-1 text-3xl font-extrabold text-orange-600">
                ৳{item.price}
              </p>

              <p className="mt-4 text-sm text-gray-500">Location</p>

              <p className="mt-1 font-semibold text-gray-800">
                {item.location}
              </p>
            </div>

            {isCustomer && !isOwnItem ? (
              <form
                onSubmit={handleOrder}
                className="mt-8 space-y-4 border-t border-gray-100 pt-6"
              >
                <h2 className="text-xl font-bold text-gray-900">
                  Place Your Order
                </h2>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Delivery Date
                  </label>

                  <div className="relative">
                    <input
                      type="date"
                      required
                      min={new Date().toLocaleDateString("en-CA")}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      onClick={(e) => {
                        e.currentTarget.showPicker?.();
                      }}
                      className="date-input w-full cursor-pointer rounded-lg border border-gray-200 py-3 pl-4 pr-12 text-gray-700 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />

                    <Calendar
                      size={20}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Delivery Address
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter your full delivery address"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Message (Optional)
                  </label>

                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any special instructions?"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-orange-600 px-6 py-3 font-bold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Placing Order..." : "Place Order"}
                </button>
              </form>
            ) : (
              <p className="mt-8 rounded-lg bg-orange-50 p-4 text-sm font-medium text-orange-700">
                Only customers can place orders for this pizza. Vendors cannot order their own items.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}




