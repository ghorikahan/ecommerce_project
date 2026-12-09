"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import { registerUser } from "@/lib/services/user.service";
import { ServiceError } from "@/lib/services/errors";
import type { ActionResult } from "@/types";

export async function loginAction(
  _prevState: ActionResult<{ redirectTo: string }> | undefined,
  formData: FormData
): Promise<ActionResult<{ redirectTo: string }>> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const callbackUrl = String(formData.get("callbackUrl") ?? "/");
  const safeRedirect = callbackUrl.startsWith("/") ? callbackUrl : "/";

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors below.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return {
      success: true,
      message: "Signed in successfully.",
      data: { redirectTo: safeRedirect },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }
    return {
      success: false,
      message: "Unable to sign in right now. Please try again.",
    };
  }
}

export async function registerAction(
  _prevState: ActionResult<{ redirectTo: string }> | undefined,
  formData: FormData
): Promise<ActionResult<{ redirectTo: string }>> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
  const callbackUrl = String(formData.get("callbackUrl") ?? "/");
  const safeRedirect = callbackUrl.startsWith("/") ? callbackUrl : "/";

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors below.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });

    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    return {
      success: true,
      message: "Account created successfully.",
      data: { redirectTo: safeRedirect },
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return {
      success: false,
      message: "Could not complete registration. Please try again.",
    };
  }
}

export async function googleSignInAction(callbackUrl = "/") {
  const safeRedirect = callbackUrl.startsWith("/") ? callbackUrl : "/";
  await signIn("google", { redirectTo: safeRedirect });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
