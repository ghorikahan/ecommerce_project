"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useActionState, useEffect, useState } from "react";
import { googleSignInAction, loginAction } from "@/actions/auth.actions";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const { update } = useSession();
  const [state, formAction, isPending] = useActionState(loginAction, undefined);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (state?.success && state.data?.redirectTo) {
      const target = state.data.redirectTo;
      void update().then(() => {
        router.push(target);
        router.refresh();
      });
    }
  }, [state, router, update]);

  return (
    <div className="w-full max-w-md rounded-3xl border border-border-warm bg-white p-8 shadow-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold text-ink">Welcome Back</h1>
        <p className="text-sm text-ink-muted">
          Sign in to sync your cart, checkout, and track orders.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={state?.fieldErrors?.email ? "login-email-error" : undefined}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {state?.fieldErrors?.email && (
            <p id="login-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            required
            aria-describedby={
              state?.fieldErrors?.password ? "login-password-error" : undefined
            }
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {state?.fieldErrors?.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        {state?.message && !state.success && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
        >
          {isPending ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="relative flex items-center justify-center">
        <span className="border-t border-border-warm w-full" />
        <span className="bg-white px-3 text-xs text-slate-400">OR</span>
        <span className="border-t border-border-warm w-full" />
      </div>

      <form action={() => googleSignInAction(callbackUrl)}>
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-warm bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-surface-muted/60"
        >
          Continue with Google
        </button>
      </form>

      <div className="rounded-xl bg-surface-muted/60 p-3 text-xs text-ink-muted space-y-1">
        <p className="font-semibold text-slate-800">Demo Accounts (from seed):</p>
        <p>Customer: user@indiamart.demo / User@123</p>
        <p>Admin: admin@indiamart.demo / Admin@123</p>
      </div>

      <p className="text-center text-sm text-ink-muted">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-semibold text-brand hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
