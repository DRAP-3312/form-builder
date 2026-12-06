import { createHmac } from "node:crypto";

type HeaderReader = { get(name: string): string | null };

export function respondedCookieName(formId: string) {
  return `formly_responded_${formId}`;
}

export function extractClientIp(requestHeaders: HeaderReader) {
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }
  const forwardedChain = requestHeaders.get("x-forwarded-for")?.split(",") ?? [];
  const nearestProxyEntry = forwardedChain[forwardedChain.length - 1]?.trim();
  return nearestProxyEntry || null;
}

export function buildRespondentHash(
  secret: string,
  formId: string,
  ip: string,
  userAgent: string,
) {
  return createHmac("sha256", secret).update(`${formId}|${ip}|${userAgent}`).digest("hex");
}
