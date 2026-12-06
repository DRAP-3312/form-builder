import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import { USERS_PAGE_SIZE } from "./query";

const userPageSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  banned: true,
  banReason: true,
  lastLoginAt: true,
  createdAt: true,
  sessions: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 },
  _count: { select: { forms: true } },
} satisfies Prisma.UserSelect;

export type AdminUserRecord = Prisma.UserGetPayload<{ select: typeof userPageSelect }>;

type DayRow = { day: string; count: number };
type OwnerCountRow = { userId: string; count: number };

function buildUserFilter(query: string): Prisma.UserWhereInput {
  if (!query) {
    return {};
  }
  return {
    OR: [
      { email: { contains: query, mode: "insensitive" } },
      { name: { contains: query, mode: "insensitive" } },
    ],
  };
}

export async function countTotals(since: Date) {
  const [totalUsers, bannedUsers, newUsers, totalForms, publishedForms, totalSubmissions] =
    await Promise.all([
      db.user.count(),
      db.user.count({ where: { banned: true } }),
      db.user.count({ where: { createdAt: { gte: since } } }),
      db.form.count(),
      db.form.count({ where: { status: "PUBLISHED" } }),
      db.submission.count(),
    ]);
  return { totalUsers, bannedUsers, newUsers, totalForms, publishedForms, totalSubmissions };
}

export function countRegistrationsByDay(since: Date) {
  return db.$queryRaw<DayRow[]>`
    SELECT to_char("createdAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
    FROM "User"
    WHERE "createdAt" >= ${since}
    GROUP BY 1`;
}

export function countSubmissionsByDay(since: Date) {
  return db.$queryRaw<DayRow[]>`
    SELECT to_char("submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
    FROM "Submission"
    WHERE "submittedAt" >= ${since}
    GROUP BY 1`;
}

export function countUsers(query: string) {
  return db.user.count({ where: buildUserFilter(query) });
}

export function findUsersPage(query: string, page: number) {
  return db.user.findMany({
    where: buildUserFilter(query),
    select: userPageSelect,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * USERS_PAGE_SIZE,
    take: USERS_PAGE_SIZE,
  });
}

export async function countPublishedByOwner(userIds: string[]) {
  if (userIds.length === 0) {
    return new Map<string, number>();
  }
  const groups = await db.form.groupBy({
    by: ["userId"],
    where: { userId: { in: userIds }, status: "PUBLISHED" },
    _count: { _all: true },
  });
  return new Map(groups.map((group) => [group.userId, group._count._all]));
}

export async function countSubmissionsByOwner(userIds: string[]) {
  if (userIds.length === 0) {
    return new Map<string, number>();
  }
  const rows = await db.$queryRaw<OwnerCountRow[]>`
    SELECT f."userId" AS "userId", COUNT(s.id)::int AS count
    FROM "Submission" s
    JOIN "Form" f ON f.id = s."formId"
    WHERE f."userId" IN (${Prisma.join(userIds)})
    GROUP BY f."userId"`;
  return new Map(rows.map((row) => [row.userId, row.count]));
}

export function findUserForGuard(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, banned: true },
  });
}

export async function deleteSubmissionsByOwner(userId: string) {
  await db.submission.deleteMany({ where: { form: { userId } } });
}
