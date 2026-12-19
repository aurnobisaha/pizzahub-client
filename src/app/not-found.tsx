import Link from "next/link";
import { Pizza, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-orange-50 px-6 text-center">
      <Pizza size={75} className="mb-5 text-orange-600" />

      <h1 className="text-7xl font-extrabold text-orange-600">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-bold text-gray-900">
        Oops! Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-gray-600">
        The page you are looking for does not exist or may have been moved.
      </p>

      <Link
        href="/"
        className="mt-7 flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
      >
        <Home size={20} />
        Back to Home
      </Link>
    </main>
  );
}