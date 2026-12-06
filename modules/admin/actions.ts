"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/modules/auth/session";
import { blockUserSchema, userIdSchema } from "./schemas";
import { AdminServiceError, blockUser, deleteUser, unblockUser } from "./service";
import type { AdminActionResult } from "./types";

async function invalidDataResult(): Promise<AdminActionResult> {
  const t = await getTranslations("common");
  return { message: t("invalidData") };
}

function toErrorResult(error: unknown): AdminActionResult {
  if (error instanceof AdminServiceError) {
    return { message: error.message };
  }
  throw error;
}

function refreshAdmin() {
  revalidatePath("/dashboard/admin");
}

export async function blockUserAction(userId: string, input: unknown): Promise<AdminActionResult> {
  const admin = await requireAdmin();
  const parsedId = userIdSchema.safeParse(userId);
  const parsed = blockUserSchema.safeParse(input);
  if (!parsedId.success || !parsed.success) {
    return invalidDataResult();
  }

  try {
    await blockUser(admin, parsedId.data, parsed.data.reason);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshAdmin();
  return {};
}

export async function unblockUserAction(userId: string): Promise<AdminActionResult> {
  const admin = await requireAdmin();
  const parsedId = userIdSchema.safeParse(userId);
  if (!parsedId.success) {
    return invalidDataResult();
  }

  try {
    await unblockUser(admin, parsedId.data);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshAdmin();
  return {};
}

export async function deleteUserAction(userId: string): Promise<AdminActionResult> {
  const admin = await requireAdmin();
  const parsedId = userIdSchema.safeParse(userId);
  if (!parsedId.success) {
    return invalidDataResult();
  }

  try {
    await deleteUser(admin, parsedId.data);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshAdmin();
  return {};
}
