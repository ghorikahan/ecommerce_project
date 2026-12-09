"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Package, ShoppingBag, User } from "lucide-react";

const ACCOUNT_LINKS = [
  { label: "Profile", href: "/account", icon: User },
  { label: "My Orders", href: "/orders", icon: Package },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
  { label: "Checkout", href: "/checkout", icon: ShoppingBag },
];

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Account navigation"
      className="rounded-2xl border border-border-warm bg-white p-3 shadow-sm space-y-1"
    >
      {ACCOUNT_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/account"
            ? pathname === "/account"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-brand-soft text-brand-hover"
                : "text-ink-muted hover:bg-surface-muted/60 hover:text-ink"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
