import "server-only";
import { headers } from "next/headers";
import { extractClientIp } from "@/lib/client-ip";
import { env } from "@/lib/env";
import { isRateLimited, RATE_LIMITS } from "@/lib/rate-limit";
import { buildVisitorHash, looksLikeBot } from "@/lib/visitor-hash";
import { getCurrentUser } from "@/modules/auth/session";
import { getForm, getPublicForm } from "@/modules/forms/service";
import type { UserDTO } from "@/modules/auth/types";
import {
  countDemoLoginsByDay,
  countDemoLoginTotals,
  countFormTraffic,
  countVisitsByDay,
  countVisitsByPage,
  countVisitTotals,
  countVisitorsByDay,
  deleteDemoLoginsBefore,
  deletePageViewsBefore,
  findTrackingStart,
  hasRecentPageView,
  insertPageView,
} from "./repository";
import type { TrackPageViewInput } from "./schemas";
import { FORM_TRAFFIC_WINDOW_DAYS, TRACKED_PAGES, type FormTrafficDTO, type TrafficStats } from "./types";


const SAME_VISIT_WINDOW_MS = 30 * 60 * 1000;
const RETENTION_DAYS = 90;
const PURGE_PROBABILITY = 0.02;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function recordPageView(view: TrackPageViewInput) {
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

  let formId: string | null = null;
  if (view.page === "PUBLIC_FORM") {
    const form = await getPublicForm(view.slug);
    if (!form || form.status !== "PUBLISHED") {
      return;
    }
    formId = form.id;
  }

  const visitorId = buildVisitorHash(env.BETTER_AUTH_SECRET, ip, userAgent);
  const sameVisitSince = new Date(Date.now() - SAME_VISIT_WINDOW_MS);
  if (await hasRecentPageView(view.page, visitorId, formId, sameVisitSince)) {
    return;
  }
  await insertPageView(view.page, visitorId, formId);

  if (Math.random() < PURGE_PROBABILITY) {
    const retentionStart = new Date(Date.now() - RETENTION_DAYS * DAY_MS);
    await deletePageViewsBefore(retentionStart);
    await deleteDemoLoginsBefore(retentionStart);
  }
}

export async function getTrafficStats(admin: UserDTO, since: Date): Promise<TrafficStats> {
  if (!admin.isAdmin) {
    throw new Error("Forbidden");
  }
  const [totals, byPage, visitsByDay, visitorsByDay, demoTotals, demoLoginsByDay] = await Promise.all([
    countVisitTotals(since),
    countVisitsByPage(since),
    countVisitsByDay(since),
    countVisitorsByDay(since),
    countDemoLoginTotals(since),
    countDemoLoginsByDay(since),
  ]);

  return {
    ...totals,
    byPage: TRACKED_PAGES.map(
      (page) => byPage.find((row) => row.page === page) ?? { page, visits: 0, visitors: 0 },
    ),
    visitsByDay,
    visitorsByDay,
    demo: { ...demoTotals, loginsByDay: demoLoginsByDay },
  };
}

export async function getFormTraffic(userId: string, formId: string): Promise<FormTrafficDTO | null> {
  const form = await getForm(userId, formId);
  if (!form) {
    return null;
  }
  const since = new Date(Date.now() - FORM_TRAFFIC_WINDOW_DAYS * DAY_MS);
  const trackingStart = await findTrackingStart();
  const responsesSince = trackingStart && trackingStart > since ? trackingStart : since;
  const totals = await countFormTraffic(formId, since, responsesSince);
  const responseRate =
    totals.uniqueVisitors > 0
      ? Math.min(100, Math.round((totals.responses / totals.uniqueVisitors) * 100))
      : null;

  return { ...totals, responseRate, windowDays: FORM_TRAFFIC_WINDOW_DAYS };
}
