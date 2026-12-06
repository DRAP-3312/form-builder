import "server-only";
import { APIError } from "better-auth/api";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import type { LoginInput, RegisterInput } from "./types";

export class AuthServiceError extends Error {}

const errorKeys = {
  INVALID_EMAIL_OR_PASSWORD: "invalidCredentials",
  USER_ALREADY_EXISTS: "userExists",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "userExists",
  BANNED_USER: "banned",
} as const;

async function toServiceError(error: unknown) {
  if (error instanceof APIError) {
    const t = await getTranslations("auth.errors");
    const code = typeof error.body?.code === "string" ? error.body.code : "";
    const key = code in errorKeys ? errorKeys[code as keyof typeof errorKeys] : "generic";
    return new AuthServiceError(t(key));
  }
  return error;
}

export async function registerUser(input: RegisterInput) {
  try {
    await auth.api.signUpEmail({ body: input });
  } catch (error) {
    throw await toServiceError(error);
  }
}

export async function loginUser(input: LoginInput) {
  try {
    await auth.api.signInEmail({ body: input });
  } catch (error) {
    throw await toServiceError(error);
  }
}

export async function logoutUser(requestHeaders: Headers) {
  await auth.api.signOut({ headers: requestHeaders });
}
