"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useState } from "react";
import { z } from "zod";
import { googleSignInAction } from "@/actions/auth.actions";
import { loginSchema } from "@/lib/validations/auth.schema";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const { update } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>(
    {}
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMessage("Please fix the validation errors below.");
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }

    setIsPending(true);
    try {
      const res = await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });

      if (!res || res.error) {
        setErrorMessage("Invalid email or password.");
        setIsPending(false);
        return;
      }

      await update();
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
      setIsPending(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-border-warm bg-white p-8 shadow-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold text-ink">Welcome Back</h1>
        <p className="text-sm text-ink-muted">
          Sign in to sync your cart, checkout, and track orders.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {fieldErrors.email && (
            <p id="login-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {fieldErrors.email[0]}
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={
              fieldErrors.password ? "login-password-error" : undefined
            }
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {fieldErrors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {fieldErrors.password[0]}
            </p>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {errorMessage}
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
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-warm bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-surface-muted"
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
