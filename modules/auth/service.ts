import "server-only";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import type { LoginInput, RegisterInput } from "./types";

export class AuthServiceError extends Error {}

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Correo o contraseña incorrectos",
  USER_ALREADY_EXISTS: "Ya existe una cuenta con ese correo",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya existe una cuenta con ese correo",
};

function toServiceError(error: unknown) {
  if (error instanceof APIError) {
    const code = typeof error.body?.code === "string" ? error.body.code : "";
    return new AuthServiceError(
      errorMessages[code] ?? "No se pudo completar la solicitud",
    );
  }
  return error;
}

export async function registerUser(input: RegisterInput) {
  try {
    await auth.api.signUpEmail({ body: input });
  } catch (error) {
    throw toServiceError(error);
  }
}

export async function loginUser(input: LoginInput) {
  try {
    await auth.api.signInEmail({ body: input });
  } catch (error) {
    throw toServiceError(error);
  }
}

export async function logoutUser(requestHeaders: Headers) {
  await auth.api.signOut({ headers: requestHeaders });
}
