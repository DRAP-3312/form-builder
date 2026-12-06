"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { isRateLimited, RATE_LIMITS } from "@/lib/rate-limit";
import { loginSchema, registerSchema } from "./schemas";
import {
  AuthServiceError,
  loginUser,
  logoutUser,
  registerUser,
} from "./service";
import type { AuthActionResult } from "./types";

async function invalidDataResult(): Promise<AuthActionResult> {
  const t = await getTranslations("common");
  return { message: t("invalidData") };
}

function refreshSessionViews() {
  revalidatePath("/", "layout");
}

async function rateLimitedResult(): Promise<AuthActionResult> {
  const t = await getTranslations("common");
  return { message: t("rateLimited") };
}

export async function registerAction(input: unknown): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return invalidDataResult();
  }
  if (await isRateLimited("register", RATE_LIMITS.register)) {
    return rateLimitedResult();
  }

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { message: error.message };
    }
    throw error;
  }

  refreshSessionViews();
  redirect("/dashboard");
}

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return invalidDataResult();
  }
  if (await isRateLimited("login", RATE_LIMITS.login)) {
    return rateLimitedResult();
  }

  try {
    await loginUser(parsed.data);
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { message: error.message };
    }
    throw error;
  }

  refreshSessionViews();
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await logoutUser(await headers());
  refreshSessionViews();
  redirect("/login");
}
