
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  Pizza,
  ClipboardList,
  PlusCircle,
  Utensils,
  Users,
  Receipt,
  Crown,
} from "lucide-react";

interface SidebarProps {
  role: "customer" | "vendor" | "admin";
}

const menuItems = {
  customer: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Orders", href: "/dashboard#my-orders", icon: ClipboardList },
    { name: "Profile Settings", href: "/dashboard/profile", icon: User },
  ],

  vendor: [
    { name: "Dashboard", href: "/vendor/dashboard", icon: LayoutDashboard },
    { name: "Add Menu", href: "/vendor/add-menu", icon: PlusCircle },
    { name: "My Menu", href: "/vendor/menu", icon: Pizza },
    { name: "My Orders", href: "/vendor/orders", icon: ClipboardList },
    { name: "Subscription", href: "/vendor/subscription", icon: Crown },
    { name: "Profile Settings", href: "/vendor/profile", icon: User },
  ],

  admin: [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Pending Menu", href: "/admin", icon: Utensils },
    { name: "Manage Users", href: "/admin/users", icon: Users },
    { name: "Transactions", href: "/admin/transactions", icon: Receipt },
    { name: "Profile Settings", href: "/admin/profile", icon: User },
  ],
};

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:min-h-[calc(100vh-100px)] md:w-64">
      <h2 className="mb-6 text-xl font-bold text-gray-900">
        {role.charAt(0).toUpperCase() + role.slice(1)} Panel
      </h2>

      <nav className="space-y-2">
        {menuItems[role].map((item) => {
          const Icon = item.icon;

          const hrefWithoutHash = item.href.split("#")[0];

          const active =
            pathname === hrefWithoutHash &&
            (item.href.includes("#")
              ? false
              : item.href !== "/admin" &&
                item.href !== "/dashboard" ||
                pathname === item.href);

          return (
            <Link
              key={item.href + item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-orange-100 text-orange-700"
                  : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}


