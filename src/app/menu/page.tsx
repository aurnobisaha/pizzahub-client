
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

export default function MenuPage() {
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

        <div className="mb-8 flex flex-col gap-3 rounded-xl bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-gray-200 px-3 py-3 sm:px-4">
            <Search className="shrink-0 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search pizza by name..."
              className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none sm:text-base"
            />
          </div>

          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-orange-500 hover:text-orange-600 sm:w-auto sm:text-base"
          >
            <SlidersHorizontal size={20} />
            <span>Filter Menu</span>
          </button>
        </div>

        <div className="rounded-2xl border border-dashed border-orange-300 bg-white px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">
            No Pizzas Available Yet
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500 sm:text-base">
            Our delicious menu is coming soon. Please check back later!
          </p>

          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 sm:px-6 sm:text-base"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

