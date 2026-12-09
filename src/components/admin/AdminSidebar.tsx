"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const ADMIN_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await signOut({ redirect: false });
    useCartStore.getState().clearCart();
    useCartStore.getState().setSyncedUserId(null);
    useWishlistStore.getState().clearWishlist();
    useWishlistStore.getState().setSyncedUserId(null);
    router.push("/");
    router.refresh();
  };

  return (
    <aside className="flex w-full flex-col justify-between bg-[#0B1120] text-slate-100 md:min-h-screen md:w-64 md:shrink-0">
      <div className="p-5 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <Link href="/admin" className="text-lg font-extrabold tracking-tight text-white">
            IndiaMart <span className="text-blue-400">Admin</span>
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4 space-y-3">
        <div className="px-2">
          <p className="truncate text-xs font-semibold text-white">{adminName}</p>
          <p className="truncate text-[11px] text-slate-400">{adminEmail}</p>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
        >
          <Store className="h-3.5 w-3.5 text-blue-400" />
          View Storefront
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-slate-900"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
