import "server-only";
import { db } from "@/lib/db";
import type { PageTraffic, TrackedPage, TrafficDayRow } from "./types";

export async function hasRecentPageView(
  page: TrackedPage,
  visitorId: string,
  formId: string | null,
  since: Date,
) {
  const existing = await db.pageView.findFirst({
    where: { page, visitorId, formId, createdAt: { gte: since } },
    select: { id: true },
  });
  return existing !== null;
}

export function insertPageView(page: TrackedPage, visitorId: string, formId: string | null) {
  return db.pageView.create({ data: { page, visitorId, formId }, select: { id: true } });
}

export async function findTrackingStart() {
  const first = await db.pageView.findFirst({
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });
  return first?.createdAt ?? null;
}

export async function countFormTraffic(formId: string, since: Date, responsesSince: Date) {
  const [views, visitorRows, responses] = await Promise.all([
    db.pageView.count({ where: { formId, createdAt: { gte: since } } }),
    db.$queryRaw<{ count: number }[]>`
      SELECT COUNT(DISTINCT "visitorId")::int AS count
      FROM "PageView"
      WHERE "formId" = ${formId} AND "createdAt" >= ${since}`,
    db.submission.count({ where: { formId, submittedAt: { gte: responsesSince } } }),
  ]);

  return { views, uniqueVisitors: visitorRows[0]?.count ?? 0, responses };
}

export function deletePageViewsBefore(before: Date) {
  return db.pageView.deleteMany({ where: { createdAt: { lt: before } } });
}

export async function countVisitTotals(since: Date) {
  const [totalVisits, uniqueRows, returningRows] = await Promise.all([
    db.pageView.count({ where: { createdAt: { gte: since } } }),
    db.$queryRaw<{ count: number }[]>`
      SELECT COUNT(DISTINCT "visitorId")::int AS count
      FROM "PageView"
      WHERE "createdAt" >= ${since}`,
    db.$queryRaw<{ count: number }[]>`
      SELECT COUNT(*)::int AS count
      FROM (
        SELECT "visitorId"
        FROM "PageView"
        WHERE "createdAt" >= ${since}
        GROUP BY "visitorId"
        HAVING COUNT(DISTINCT ("createdAt" AT TIME ZONE 'UTC')::date) >= 2
      ) returning_visitors`,
  ]);

  return {
    totalVisits,
    uniqueVisitors: uniqueRows[0]?.count ?? 0,
    returningVisitors: returningRows[0]?.count ?? 0,
  };
}

export function countVisitsByPage(since: Date) {
  return db.$queryRaw<PageTraffic[]>`
    SELECT page::text AS page, COUNT(*)::int AS visits, COUNT(DISTINCT "visitorId")::int AS visitors
    FROM "PageView"
    WHERE "createdAt" >= ${since}
    GROUP BY page`;
}

export function countVisitsByDay(since: Date) {
  return db.$queryRaw<TrafficDayRow[]>`
    SELECT to_char("createdAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
    FROM "PageView"
    WHERE "createdAt" >= ${since}
    GROUP BY 1`;
}

export function countVisitorsByDay(since: Date) {
  return db.$queryRaw<TrafficDayRow[]>`
    SELECT to_char("createdAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
           COUNT(DISTINCT "visitorId")::int AS count
    FROM "PageView"
    WHERE "createdAt" >= ${since}
    GROUP BY 1`;
}

export function deleteDemoLoginsBefore(cutoff: Date) {
  return db.demoLogin.deleteMany({ where: { createdAt: { lt: cutoff } } });
}

export async function countDemoLoginTotals(since: Date) {
  const rows = await db.$queryRaw<{ logins: number; visitors: number }[]>`
    SELECT COUNT(*)::int AS logins, COUNT(DISTINCT "visitorId")::int AS visitors
    FROM "DemoLogin"
    WHERE "createdAt" >= ${since}`;
  return rows[0] ?? { logins: 0, visitors: 0 };
}

export function countDemoLoginsByDay(since: Date) {
  return db.$queryRaw<TrafficDayRow[]>`
    SELECT to_char("createdAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
    FROM "DemoLogin"
    WHERE "createdAt" >= ${since}
    GROUP BY 1`;
}
