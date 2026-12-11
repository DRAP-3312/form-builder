import { createHmac } from "node:crypto";

const BOT_USER_AGENT_PATTERN =
  /bot|crawl|spider|slurp|headless|preview|monitor|uptime|curl|wget|python-requests|facebookexternalhit/i;

export function buildVisitorHash(secret: string, ip: string, userAgent: string) {
  return createHmac("sha256", secret).update(`visitor|${ip}|${userAgent}`).digest("hex");
}

export function looksLikeBot(userAgent: string) {
  return userAgent.trim() === "" || BOT_USER_AGENT_PATTERN.test(userAgent);
}
