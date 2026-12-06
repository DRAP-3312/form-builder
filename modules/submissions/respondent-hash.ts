import { createHmac } from "node:crypto";

type HeaderReader = { get(name: string): string | null };

export function respondedCookieName(formId: string) {
  return `formly_responded_${formId}`;
}

export function extractClientIp(requestHeaders: HeaderReader) {
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || requestHeaders.get("x-real-ip")?.trim();
  return ip || null;
}

export function buildRespondentHash(
  secret: string,
  formId: string,
  ip: string,
  userAgent: string,
) {
  return createHmac("sha256", secret).update(`${formId}|${ip}|${userAgent}`).digest("hex");
}
