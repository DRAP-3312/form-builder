"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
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

export async function registerAction(input: unknown): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return invalidDataResult();
  }

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { message: error.message };
    }
    throw error;
  }

  redirect("/dashboard");
}

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return invalidDataResult();
  }

  try {
    await loginUser(parsed.data);
  } catch (error) {
    if (error instanceof AuthServiceError) {
      return { message: error.message };
    }
    throw error;
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await logoutUser(await headers());
  redirect("/login");
}
