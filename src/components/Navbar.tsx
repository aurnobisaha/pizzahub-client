import Link from "next/link";
import { Pizza } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Pizza className="text-orange-600" size={30} />
          <span className="text-2xl font-extrabold text-gray-900">
            Pizza<span className="text-orange-600">Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="font-medium text-gray-700 hover:text-orange-600">
            Home
          </Link>

          <Link
            href="/menu"
            className="font-medium text-gray-700 hover:text-orange-600"
          >
             Menu
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 font-semibold text-gray-700 hover:text-orange-600"
          >
            Sign In
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-orange-600 px-5 py-2.5 font-semibold text-white transition hover:bg-orange-700"
          >
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}