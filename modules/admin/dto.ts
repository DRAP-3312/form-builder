import "server-only";
import type { AdminUserRecord } from "./repository";
import type { AdminUserDTO } from "./types";

export function toAdminUserDTO(
  record: AdminUserRecord,
  publishedCount: number,
  submissionCount: number,
): AdminUserDTO {
  const lastSession = record.sessions[0];
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    isAdmin: record.role === "admin",
    isBanned: record.banned,
    banReason: record.banReason,
    createdAt: record.createdAt.toISOString(),
    lastActiveAt: (record.lastLoginAt ?? lastSession?.updatedAt)?.toISOString() ?? null,
    formCount: record._count.forms,
    publishedCount,
    submissionCount,
  };
}
