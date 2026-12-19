
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bike,
  Clock,
  Pizza,
  Search,
  ShoppingBag,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

type MenuItem = {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
};

const categories = [
  "Classic Pizzas",
  "Cheese Pizzas",
  "Chicken Pizzas",
  "Vegetarian Pizzas",
];

export default function Home() {
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFeaturedItems() {
      try {
        const response = await fetch(`${API_URL}/menu`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load featured pizzas");
        }

        const data = await response.json();

        setFeaturedItems(
          Array.isArray(data) ? data.slice(0, 6) : []
        );
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Featured pizzas error:", error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    fetchFeaturedItems();

    return () => controller.abort();
  }, []);

  return (
    <main className="flex-1">

      {/* Hero Section */}
      <section className="bg-orange-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-5 inline-block rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
              Freshly Made, Happily Delivered
            </p>

            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-6xl">
              Your Favorite
              <span className="block text-orange-600">
                Pizza, Delivered.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
              Discover delicious pizzas from local restaurants and enjoy
              fresh flavors delivered straight to your doorstep.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-7 py-3.5 font-semibold text-white transition hover:bg-orange-700"
              >
                Explore Menu
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/register"
                className="rounded-lg border border-gray-300 px-7 py-3.5 font-semibold text-gray-800 transition hover:bg-white"
              >
                Join PizzaHub
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="flex aspect-square w-full max-w-md items-center justify-center rounded-full bg-orange-100">
              <div className="flex h-64 w-64 items-center justify-center rounded-full bg-orange-200 md:h-80 md:w-80">
                <Pizza
                  size={170}
                  strokeWidth={1.2}
                  className="text-orange-600"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Pizzas */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold text-orange-600">
              OUR SPECIALITIES
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Featured Pizzas
            </h2>

            <p className="mt-3 text-gray-600">
              Discover some of our delicious pizza choices.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center gap-2 font-semibold text-orange-600 hover:text-orange-700"
          >
            View All <ArrowRight size={18} />
          </Link>
        </div>

        {loading ? (
          <p className="py-12 text-center text-orange-600">
            Loading delicious pizzas...
          </p>
        ) : featuredItems.length === 0 ? (
          <div className="rounded-xl bg-orange-50 py-12 text-center">
            <Pizza size={40} className="mx-auto text-orange-400" />
            <p className="mt-3 text-gray-600">
              No featured pizzas available yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative flex h-52 items-center justify-center bg-orange-100">
                  {item.images?.[0] ? (
                    <Image
                      src={item.images[0]}
                      alt={item.itemName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <Pizza size={64} className="text-orange-400" />
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase text-orange-600">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-gray-900">
                    {item.itemName}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xl font-bold text-orange-600">
                      ৳{item.price}
                    </span>

                    <Link
                      href={`/menu/${item._id}`}
                      className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Popular Categories */}
      <section className="bg-orange-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="font-semibold text-orange-600">
              EXPLORE BY CATEGORY
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Find Your Favorite Pizza
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category}
                href="/menu"
                className="rounded-2xl border border-orange-100 bg-white p-7 text-center transition hover:-translate-y-1 hover:shadow-md"
              >
                <Pizza size={38} className="mx-auto text-orange-500" />

                <h3 className="mt-4 font-bold text-gray-900">
                  {category}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Explore Menu
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose PizzaHub */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="font-semibold text-orange-600">
            WHY PIZZAHUB
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            A Better Way to Enjoy Pizza
          </h2>

          <p className="mt-4 text-gray-600">
            Great food and a convenient ordering experience.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Pizza size={28} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Delicious Choices
            </h3>

            <p className="mt-3 leading-7 text-gray-600">
              Explore different pizzas and discover your next favorite meal.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Bike size={28} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Easy Ordering
            </h3>

            <p className="mt-3 leading-7 text-gray-600">
              Place your order with your preferred delivery date and address.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Clock size={28} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Track Your Orders
            </h3>

            <p className="mt-3 leading-7 text-gray-600">
              Stay updated on your order status from your dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-orange-50 px-6 py-20 text-gray-900">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="font-semibold text-orange-600">
              SIMPLE & EASY
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              How PizzaHub Works
            </h2>

            <p className="mt-4 text-gray-600">
              Enjoy your favorite pizza in just three simple steps.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            <div className="text-center">
              <Search size={42} className="mx-auto text-orange-600" />

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                1. Explore Menu
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                Browse our menu and discover delicious pizzas.
              </p>
            </div>

            <div className="text-center">
              <ShoppingBag size={42} className="mx-auto text-orange-600" />

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                2. Place Your Order
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                Choose your pizza and provide your delivery details.
              </p>
            </div>

            <div className="text-center">
              <Bike size={42} className="mx-auto text-orange-600" />

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                3. Enjoy Your Pizza
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                Get ready to enjoy your favorite pizza.
              </p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}



