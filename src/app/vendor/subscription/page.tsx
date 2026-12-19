
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  Check,
  Crown,
  Pizza,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function VendorSubscriptionPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [currentPlan, setCurrentPlan] = useState("free");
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

    async function loadPlan() {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found.");
        }

        const response = await fetch(
          `${API_URL}/vendor/subscription`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load subscription plan.");
        }

        const data = await response.json();

        if (!cancelled) {
          setCurrentPlan(
            data.subscriptionPlan === "premium"
              ? "premium"
              : "free"
          );
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load subscription."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPlan();

    return () => {
      cancelled = true;
    };
  }, [session, isPending, router]);

  if (isPending || !session || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="font-semibold text-orange-600">
          Loading subscription...
        </p>
      </div>
    );
  }

  if (session.user.role !== "vendor") return null;

  return (
    <DashboardLayout role="vendor">
      <div className="space-y-8">
        <div>
          <p className="font-semibold uppercase tracking-widest text-orange-600">
            Vendor Subscription
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
            Subscription Plans
          </h1>

          <p className="mt-3 text-gray-600">
            Manage your PizzaHub vendor subscription.
          </p>
        </div>

        <div className="rounded-xl border border-orange-100 bg-orange-50 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-white p-3">
              <Crown className="text-orange-600" size={30} />
            </div>

            <div>
              <p className="text-sm font-medium text-gray-600">
                Your Current Plan
              </p>

              <h2 className="mt-1 text-2xl font-extrabold capitalize text-gray-900">
                {currentPlan}
              </h2>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Pizza className="text-orange-600" size={28} />

              <h2 className="text-xl font-bold text-gray-900">
                Free Plan
              </h2>
            </div>

            <p className="mb-6 text-3xl font-extrabold text-gray-900">
              ৳0
              <span className="text-sm font-medium text-gray-500">
                {" "} / forever
              </span>
            </p>

            <ul className="space-y-4 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Up to 3 active menu items
              </li>

              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Basic vendor dashboard
              </li>

              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Manage customer orders
              </li>

              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Standard menu listing
              </li>
            </ul>

            {currentPlan === "free" && (
              <div className="mt-7 rounded-lg bg-green-50 px-4 py-3 text-center font-semibold text-green-700">
                Your Current Plan
              </div>
            )}
          </div>

          <div className="rounded-xl border-2 border-orange-500 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Sparkles className="text-orange-600" size={28} />

              <h2 className="text-xl font-bold text-gray-900">
                Premium Plan
              </h2>
            </div>

            <p className="mb-6 text-3xl font-extrabold text-gray-900">
              Premium
            </p>

            <ul className="space-y-4 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Unlimited active menu items
              </li>

              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Premium vendor badge
              </li>

              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                Featured menu placement
              </li>

              <li className="flex items-center gap-2">
                <Check className="text-green-600" size={19} />
                All vendor dashboard features
              </li>
            </ul>

            {currentPlan === "premium" ? (
              <div className="mt-7 flex items-center justify-center gap-2 rounded-lg bg-green-50 px-4 py-3 font-semibold text-green-700">
                <ShieldCheck size={20} />
                Your Current Plan
              </div>
            ) : (
              <form
                action="/api/checkout_sessions"
                method="POST"
                className="mt-7"
              >
                <button
                  type="submit"
                  role="link"
                  className="w-full rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Crown size={19} />
                    Upgrade to Premium
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
