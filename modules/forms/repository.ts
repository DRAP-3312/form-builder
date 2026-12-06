import "server-only";
import type { Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import type { FormStatus, FormTheme } from "./types";

const formSelect = {
  id: true,
  title: true,
  description: true,
  slug: true,
  status: true,
  theme: true,
  limitOneResponse: true,
  updatedAt: true,
  _count: { select: { submissions: true } },
} satisfies Prisma.FormSelect;

export type FormRecord = Prisma.FormGetPayload<{ select: typeof formSelect }>;

type NewFormData = {
  userId: string;
  title: string;
  description: string | null;
  slug: string;
};

type FormDetailsData = {
  title: string;
  description: string | null;
};

export function findFormsByUser(userId: string) {
  return db.form.findMany({
    where: { userId },
    select: formSelect,
    orderBy: { updatedAt: "desc" },
  });
}

export function findFormByUser(id: string, userId: string) {
  return db.form.findFirst({
    where: { id, userId },
    select: formSelect,
  });
}

export function findFormBySlug(slug: string) {
  return db.form.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      theme: true,
      limitOneResponse: true,
      user: { select: { banned: true } },
    },
  });
}

export async function slugExists(slug: string) {
  return (await db.form.count({ where: { slug } })) > 0;
}

export type StatusChangeResult = "updated" | "stale" | "limit";

async function lockUserForms(tx: Prisma.TransactionClient, userId: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`;
}

export function insertFormWithinLimit(
  data: NewFormData,
  maxForms: number | null,
) {
  return db.$transaction(async (tx) => {
    await lockUserForms(tx, data.userId);
    if (
      maxForms !== null &&
      (await tx.form.count({ where: { userId: data.userId } })) >= maxForms
    ) {
      return null;
    }
    return tx.form.create({ data, select: formSelect });
  });
}

export function countFormsByUser(userId: string) {
  return db.form.count({ where: { userId } });
}

export function countFormsByUserAndStatus(userId: string, status: FormStatus) {
  return db.form.count({ where: { userId, status } });
}

export async function updateFormDetails(
  id: string,
  userId: string,
  data: FormDetailsData,
) {
  const result = await db.form.updateMany({ where: { id, userId }, data });
  return result.count > 0;
}

export async function updateFormTheme(
  id: string,
  userId: string,
  theme: FormTheme,
) {
  const result = await db.form.updateMany({
    where: { id, userId },
    data: { theme: theme as Prisma.InputJsonValue },
  });
  return result.count > 0;
}

export async function updateFormLimit(
  id: string,
  userId: string,
  limitOneResponse: boolean,
) {
  const result = await db.form.updateMany({
    where: { id, userId },
    data: { limitOneResponse },
  });
  return result.count > 0;
}

export function updateFormStatusWithinLimit(
  id: string,
  userId: string,
  from: FormStatus,
  to: FormStatus,
  maxPublished: number | null,
): Promise<StatusChangeResult> {
  return db.$transaction(async (tx) => {
    await lockUserForms(tx, userId);
    if (
      to === "PUBLISHED" &&
      maxPublished !== null &&
      (await tx.form.count({ where: { userId, status: "PUBLISHED" } })) >=
        maxPublished
    ) {
      return "limit";
    }
    const result = await tx.form.updateMany({
      where: { id, userId, status: from },
      data: { status: to },
    });
    return result.count > 0 ? "updated" : "stale";
  });
}

export async function deleteFormByUser(id: string, userId: string) {
  return db.$transaction(async (tx) => {
    await tx.submission.deleteMany({ where: { formId: id, form: { userId } } });
    const result = await tx.form.deleteMany({ where: { id, userId } });
    return result.count > 0;
  });
}
