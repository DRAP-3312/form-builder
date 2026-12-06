import { createHmac } from "node:crypto";

export function respondedCookieName(formId: string) {
  return `formly_responded_${formId}`;
}

export function buildRespondentHash(
  secret: string,
  formId: string,
  ip: string,
  userAgent: string,
) {
  return createHmac("sha256", secret).update(`${formId}|${ip}|${userAgent}`).digest("hex");
}
