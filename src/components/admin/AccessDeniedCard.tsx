"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function AccessDeniedCard({
  email,
  role,
}: {
  email?: string | null;
  role: string;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSwitchAccount = async () => {
    setSigningOut(true);
    await signOut({ redirect: false });
    useCartStore.getState().clearCart();
    useCartStore.getState().setSyncedUserId(null);
    useWishlistStore.getState().clearWishlist();
    useWishlistStore.getState().setSyncedUserId(null);
    router.push("/login?callbackUrl=%2Fadmin");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1120] p-6">
      <div className="max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center text-white shadow-xl space-y-4">
        <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
        <h1 className="text-2xl font-extrabold">Access Denied</h1>
        <p className="text-sm text-slate-300">
          This area is restricted to store administrators. Your current account does
          not have admin permissions.
        </p>
        {email && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-xs text-slate-300">
            Signed in as <span className="font-semibold text-white">{email}</span>{" "}
            (Role: <span className="font-semibold text-amber-400">{role}</span>)
          </div>
        )}
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSwitchAccount}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {signingOut ? "Signing out..." : "Sign Out & Switch Account"}
          </button>
          <Link
            href="/"
            className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
