
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, SlidersHorizontal, Pizza, Crown } from "lucide-react";

type MenuItem = {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  isPremiumVendor?: boolean;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pizzahub-server-theta.vercel.app";

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMenu() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (search) params.append("search", search);
        if (category) params.append("category", category);
        if (location) params.append("location", location);
        if (sort) params.append("sort", sort);

        const response = await fetch(
          `${API_URL}/menu?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to load menu.");
        }

        const data: MenuItem[] = await response.json();
        setMenuItems(data);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError("Something went wrong while loading the menu.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMenu();

    return () => controller.abort();
  }, [search, category, location, sort]);

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8 text-center sm:mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-orange-600 sm:text-sm">
            Explore Our Menu
          </p>

          <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl md:text-5xl">
            Delicious Pizzas, Made for You
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
            Discover your favorite pizzas and enjoy fresh, delicious food
            delivered to your doorstep.
          </p>
        </div>

        <div className="mb-8 rounded-xl bg-white p-3 shadow-sm sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 sm:px-4">
              <Search className="shrink-0 text-gray-400" size={20} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pizza by name..."
                className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none sm:text-base"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-orange-500 hover:text-orange-600 sm:w-auto sm:text-base"
            >
              <SlidersHorizontal size={20} />
              <span>{showFilters ? "Hide Filters" : "Filter Menu"}</span>
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Filter by category"
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              />

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Filter by location"
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              />

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-orange-500"
              >
                <option value="">Sort by price</option>
                <option value="asc">Price: Low to High</option>
                <option value="desc">Price: High to Low</option>
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-20 text-center text-lg font-medium text-orange-600">
            Loading delicious pizzas...
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-white px-4 py-16 text-center">
            <h2 className="text-xl font-bold text-red-600">{error}</h2>
            <p className="mt-3 text-sm text-gray-500">
              Please check your connection and try again.
            </p>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-300 bg-white px-4 py-16 text-center sm:px-6 sm:py-20">
            <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">
              No Pizzas Available
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
              No pizzas match your search. Try different filters!
            </p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("");
                setLocation("");
                setSort("");
              }}
              className="mt-6 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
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
                    <Pizza size={64} className="text-orange-400" />
                  )}

                  {item.isPremiumVendor && (
                    <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1.5 text-xs font-extrabold text-yellow-950 shadow-md">
                      <Crown size={14} />
                      PREMIUM
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                    {item.category}
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    {item.itemName}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xl font-bold text-orange-600">
                        ৳{item.price}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.location}
                      </p>
                    </div>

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
      </div>
    </main>
  );
}


