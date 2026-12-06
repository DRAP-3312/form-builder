import "server-only";
import { cookies, headers } from "next/headers";
import { extractClientIp } from "@/lib/client-ip";
import { env } from "@/lib/env";
import { buildRespondentHash, respondedCookieName } from "./respondent-hash";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export async function hasRespondedCookie(formId: string) {
  const cookieStore = await cookies();
  return cookieStore.has(respondedCookieName(formId));
}

export async function rememberRespondent(formId: string) {
  const cookieStore = await cookies();
  cookieStore.set(respondedCookieName(formId), "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
}

export async function getRespondentHash(formId: string) {
  if (!env.NETWORK_LIMIT_ENABLED) {
    return null;
  }
  const requestHeaders = await headers();
  const ip = extractClientIp(requestHeaders);
  if (!ip) {
    return null;
  }
  return buildRespondentHash(
    env.BETTER_AUTH_SECRET,
    formId,
    ip,
    requestHeaders.get("user-agent") ?? "",
  );
}
