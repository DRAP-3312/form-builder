import "server-only";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { getTrafficStats } from "@/modules/traffic/service";
import type { UserDTO } from "@/modules/auth/types";
import { ACTIVITY_WINDOW_DAYS, fillDailyActivity, windowStart } from "./daily";
import { toAdminUserDTO } from "./dto";
import { totalPagesFor, USERS_PAGE_SIZE } from "./query";
import {
  countPublishedByOwner,
  countRegistrationsByDay,
  countSubmissionsByDay,
  countSubmissionsByOwner,
  countTotals,
  countUsers,
  deleteSubmissionsByOwner,
  findUserForGuard,
  findUsersPage,
} from "./repository";
import type {
  AdminOverviewDTO,
  AdminUserPageDTO,
  UserListQuery,
} from "./types";

const RECENT_DAYS = 7;

export class AdminServiceError extends Error {}

type ErrorKey = "forbidden" | "notFound" | "self" | "adminTarget" | "generic";

async function adminError(key: ErrorKey) {
  const t = await getTranslations("admin.errors");
  return new AdminServiceError(t(key));
}

async function assertAdmin(admin: UserDTO) {
  if (!admin.isAdmin) {
    throw await adminError("forbidden");
  }
}

async function loadManageableTarget(admin: UserDTO, userId: string) {
  await assertAdmin(admin);
  if (userId === admin.id) {
    throw await adminError("self");
  }
  const target = await findUserForGuard(userId);
  if (!target) {
    throw await adminError("notFound");
  }
  if (target.role === "admin") {
    throw await adminError("adminTarget");
  }
  return target;
}

async function runAuthCommand(command: () => Promise<unknown>) {
  try {
    await command();
  } catch (error) {
    if (error instanceof APIError) {
      throw await adminError("generic");
    }
    throw error;
  }
}

export async function getOverview(admin: UserDTO): Promise<AdminOverviewDTO> {
  await assertAdmin(admin);
  const today = new Date();
  const recentSince = windowStart(today, RECENT_DAYS);
  const chartSince = windowStart(today, ACTIVITY_WINDOW_DAYS);

  const [totals, registrations, submissions, traffic] = await Promise.all([
    countTotals(recentSince),
    countRegistrationsByDay(chartSince),
    countSubmissionsByDay(chartSince),
    getTrafficStats(admin, chartSince),
  ]);

  return {
    totalUsers: totals.totalUsers,
    bannedUsers: totals.bannedUsers,
    newUsersLast7Days: totals.newUsers,
    totalForms: totals.totalForms,
    publishedForms: totals.publishedForms,
    totalSubmissions: totals.totalSubmissions,
    registrationsPerDay: fillDailyActivity(registrations, today),
    submissionsPerDay: fillDailyActivity(submissions, today),
    traffic: {
      totalVisits: traffic.totalVisits,
      uniqueVisitors: traffic.uniqueVisitors,
      returningVisitors: traffic.returningVisitors,
      byPage: traffic.byPage,
      visitsPerDay: fillDailyActivity(traffic.visitsByDay, today),
      visitorsPerDay: fillDailyActivity(traffic.visitorsByDay, today),
      demoLogins: traffic.demo.logins,
      demoVisitors: traffic.demo.visitors,
      demoLoginsPerDay: fillDailyActivity(traffic.demo.loginsByDay, today),
    },
  };
}

export async function listUsers(
  admin: UserDTO,
  { query, page }: UserListQuery,
): Promise<AdminUserPageDTO> {
  await assertAdmin(admin);
  const total = await countUsers(query);
  const totalPages = totalPagesFor(total);
  const currentPage = Math.min(page, totalPages);
  const records = await findUsersPage(query, currentPage);
  const ids = records.map((record) => record.id);

  const [published, submissions] = await Promise.all([
    countPublishedByOwner(ids),
    countSubmissionsByOwner(ids),
  ]);

  return {
    users: records.map((record) =>
      toAdminUserDTO(
        record,
        published.get(record.id) ?? 0,
        submissions.get(record.id) ?? 0,
      ),
    ),
    total,
    page: currentPage,
    totalPages,
    query,
  };
}

export async function blockUser(
  admin: UserDTO,
  userId: string,
  reason: string,
) {
  await loadManageableTarget(admin, userId);
  await runAuthCommand(async () =>
    auth.api.banUser({
      body: { userId, banReason: reason || undefined },
      headers: await headers(),
    }),
  );
}

export async function unblockUser(admin: UserDTO, userId: string) {
  await loadManageableTarget(admin, userId);
  await runAuthCommand(async () =>
    auth.api.unbanUser({ body: { userId }, headers: await headers() }),
  );
}

export async function deleteUser(admin: UserDTO, userId: string) {
  await loadManageableTarget(admin, userId);
  await deleteSubmissionsByOwner(userId);
  await runAuthCommand(async () =>
    auth.api.removeUser({ body: { userId }, headers: await headers() }),
  );
}

export { USERS_PAGE_SIZE };
