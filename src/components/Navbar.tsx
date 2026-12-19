"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Pizza,
  LogOut,
  User,
  PlusCircle,
  LayoutDashboard,
  ClipboardList,
  Utensils,
  Users,
  Receipt,
  Moon,
  Sun,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

const THEME_KEY = "pizzahub-theme";
const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  window.addEventListener("storage", callback);

  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark";
  } catch {
    return false;
  }
}

function getThemeServerSnapshot() {
  return false;
}

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);

  const darkMode = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const role = (session?.user as { role?: string } | undefined)?.role;

  const userImage = session?.user?.image;
  const imageError = !!userImage && failedImage === userImage;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const toggleTheme = () => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? "light" : "dark");
    } catch {
      // localStorage unavailable, ignore
    }

    themeListeners.forEach((listener) => listener());
  };

  const handleLogout = async () => {
    setLoading(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Logout failed");
        return;
      }

      toast.success("Logged out successfully!");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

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
          <Link
            href="/"
            className="font-medium text-gray-700 hover:text-orange-600"
          >
            Home
          </Link>

          <Link
            href="/menu"
            className="font-medium text-gray-700 hover:text-orange-600"
          >
            Menu
          </Link>

          {!isPending && role === "customer" && (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>
          )}

          {!isPending && role === "vendor" && (
            <>
              <Link
                href="/vendor/dashboard"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>

              <Link
                href="/vendor/add-menu"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <PlusCircle size={18} />
                Add Menu
              </Link>

              <Link
                href="/vendor/menu"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <Utensils size={18} />
                My Menu
              </Link>

              <Link
                href="/vendor/orders"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <ClipboardList size={18} />
                My Orders
              </Link>
            </>
          )}

          {!isPending && role === "admin" && (
            <>
              <Link
                href="/admin/dashboard"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <LayoutDashboard size={18} />
                Admin Dashboard
              </Link>

              <Link
                href="/admin/users"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <Users size={18} />
                Users
              </Link>

              <Link
                href="/admin/transactions"
                className="flex items-center gap-2 font-medium text-gray-700 hover:text-orange-600"
              >
                <Receipt size={18} />
                Transactions
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Light Mode" : "Dark Mode"}
            className="rounded-lg border border-gray-200 p-2.5 text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {isPending ? null : session?.user ? (
            <>
              <div className="flex items-center gap-2">
                {session.user.image && !imageError ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name}
                    width={36}
                    height={36}
                    unoptimized
                    onError={() =>
                      setFailedImage(session.user.image ?? null)
                    }
                    className="h-9 w-9 rounded-full border border-gray-200 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 bg-orange-100 text-orange-600">
                    <User size={20} />
                  </div>
                )}

                <span className="hidden font-semibold text-gray-800 sm:block">
                  {session.user.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
              >
                <LogOut size={18} />
                {loading ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </nav>
    </header>
  );
}



