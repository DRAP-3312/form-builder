import "server-only";
import { headers } from "next/headers";
import { extractClientIp } from "@/lib/client-ip";
import { env } from "@/lib/env";
import { isRateLimited, RATE_LIMITS } from "@/lib/rate-limit";
import { getCurrentUser } from "@/modules/auth/session";
import type { UserDTO } from "@/modules/auth/types";
import {
  countVisitsByDay,
  countVisitsByPage,
  countVisitTotals,
  countVisitorsByDay,
  deletePageViewsBefore,
  hasRecentPageView,
  insertPageView,
} from "./repository";
import { TRACKED_PAGES, type TrackedPage, type TrafficStats } from "./types";
import { buildVisitorHash, looksLikeBot } from "./visitor-hash";

const SAME_VISIT_WINDOW_MS = 30 * 60 * 1000;
const RETENTION_DAYS = 90;
const PURGE_PROBABILITY = 0.02;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function recordPageView(page: TrackedPage) {
  if (await getCurrentUser()) {
    return;
  }
  if (await isRateLimited("trackPageView", RATE_LIMITS.trackPageView)) {
    return;
  }

  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "";
  const ip = extractClientIp(requestHeaders);
  if (!ip || looksLikeBot(userAgent)) {
    return;
  }

  const visitorId = buildVisitorHash(env.BETTER_AUTH_SECRET, ip, userAgent);
  const sameVisitSince = new Date(Date.now() - SAME_VISIT_WINDOW_MS);
  if (await hasRecentPageView(page, visitorId, sameVisitSince)) {
    return;
  }
  await insertPageView(page, visitorId);

  if (Math.random() < PURGE_PROBABILITY) {
    await deletePageViewsBefore(new Date(Date.now() - RETENTION_DAYS * DAY_MS));
  }
}

export async function getTrafficStats(admin: UserDTO, since: Date): Promise<TrafficStats> {
  if (!admin.isAdmin) {
    throw new Error("Forbidden");
  }
  const [totals, byPage, visitsByDay, visitorsByDay] = await Promise.all([
    countVisitTotals(since),
    countVisitsByPage(since),
    countVisitsByDay(since),
    countVisitorsByDay(since),
  ]);

  return {
    ...totals,
    byPage: TRACKED_PAGES.map(
      (page) => byPage.find((row) => row.page === page) ?? { page, visits: 0, visitors: 0 },
    ),
    visitsByDay,
    visitorsByDay,
  };
}
