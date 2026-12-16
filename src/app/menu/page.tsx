
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

export default function MenuPage() {
  return (
    <main className="min-h-screen bg-orange-50 px-4 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <p className="mb-3 font-semibold uppercase tracking-widest text-orange-600">
            Explore Our Menu
          </p>
          <h1 className="text-4xl font-extrabold text-gray-900 md:text-5xl">
            Delicious Pizzas, Made for You
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Discover your favorite pizzas and enjoy fresh, delicious food
            delivered to your doorstep.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm md:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-lg border border-gray-200 px-4 py-3">
            <Search className="text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search pizza by name..."
              className="w-full bg-transparent text-gray-700 outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-gray-600">
            <SlidersHorizontal size={20} />
            <span>Filter Menu</span>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-orange-300 bg-white px-6 py-20 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            No Pizzas Available Yet
          </h2>
          <p className="mt-3 text-gray-500">
            Our delicious menu is coming soon. Please check back later!
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
