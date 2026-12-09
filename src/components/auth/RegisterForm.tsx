"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useActionState, useEffect, useRef, useState } from "react";
import { googleSignInAction, registerAction } from "@/actions/auth.actions";

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const { update } = useSession();
  const [state, formAction, isPending] = useActionState(registerAction, undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state?.success && state.data?.redirectTo) {
      const target = state.data.redirectTo;
      const pwd = passwordRef.current?.value ?? "";
      void signIn("credentials", {
        email,
        password: pwd,
        redirect: false,
      }).then(async () => {
        await update();
        router.push(target);
        router.refresh();
      });
    }
  }, [state, email, router, update]);

  return (
    <div className="w-full max-w-md rounded-3xl border border-border-warm bg-white p-8 shadow-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-extrabold text-ink">Create Account</h1>
        <p className="text-sm text-ink-muted">
          Join IndiaMart to place COD orders and track deliveries.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        <div>
          <label
            htmlFor="reg-name"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={state?.fieldErrors?.name ? "reg-name-error" : undefined}
            placeholder="Aarav Sharma"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {state?.fieldErrors?.name && (
            <p id="reg-name-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={state?.fieldErrors?.email ? "reg-email-error" : undefined}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {state?.fieldErrors?.email && (
            <p id="reg-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            Password
          </label>
          <input
            ref={passwordRef}
            id="reg-password"
            name="password"
            type="password"
            required
            aria-describedby={
              state?.fieldErrors?.password ? "reg-password-error" : undefined
            }
            placeholder="At least 6 characters"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {state?.fieldErrors?.password && (
            <p
              id="reg-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            required
            aria-describedby={
              state?.fieldErrors?.confirmPassword ? "reg-confirm-error" : undefined
            }
            placeholder="Repeat password"
            className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-ring/40"
          />
          {state?.fieldErrors?.confirmPassword && (
            <p id="reg-confirm-error" role="alert" className="mt-1 text-xs text-rose-600">
              {state.fieldErrors.confirmPassword[0]}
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
          {isPending ? "Creating account..." : "Create Account"}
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

      <p className="text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link
          href={`/login${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-semibold text-brand hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
