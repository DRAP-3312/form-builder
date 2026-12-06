import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import type { AnswerValue, FieldType } from "@/modules/fields/types";

const submissionSelect = {
  id: true,
  submittedAt: true,
  answers: {
    select: { fieldId: true, fieldLabel: true, fieldType: true, value: true },
    orderBy: { field: { order: "asc" } },
  },
} satisfies Prisma.SubmissionSelect;

export type SubmissionRecord = Prisma.SubmissionGetPayload<{
  select: typeof submissionSelect;
}>;

type NewAnswerData = {
  fieldId: string;
  fieldLabel: string;
  fieldType: FieldType;
  value: AnswerValue;
};

export function insertSubmission(
  formId: string,
  answers: NewAnswerData[],
  respondentHash: string | null,
) {
  return db.submission.create({
    data: {
      formId,
      respondentHash,
      answers: {
        create: answers.map((answer) => ({
          fieldId: answer.fieldId,
          fieldLabel: answer.fieldLabel,
          fieldType: answer.fieldType,
          value: answer.value as Prisma.InputJsonValue,
        })),
      },
    },
    select: { id: true },
  });
}

export function countSubmissionsByRespondent(
  formId: string,
  respondentHash: string,
) {
  return db.submission.count({ where: { formId, respondentHash } });
}

function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

export async function findSubmissionsPage(
  formId: string,
  userId: string,
  query: string,
  page: number,
  pageSize: number,
) {
  const textFilter = query
    ? Prisma.sql`AND EXISTS (
        SELECT 1 FROM "Answer" a
        WHERE a."submissionId" = s.id
          AND a.value::text ILIKE ${`%${escapeLikePattern(query)}%`} ESCAPE '\\'
      )`
    : Prisma.empty;

  const [totalRows, idRows] = await Promise.all([
    db.$queryRaw<{ count: number }[]>`
      SELECT COUNT(*)::int AS count
      FROM "Submission" s
      JOIN "Form" f ON f.id = s."formId"
      WHERE s."formId" = ${formId} AND f."userId" = ${userId} ${textFilter}`,
    db.$queryRaw<{ id: string }[]>`
      SELECT s.id
      FROM "Submission" s
      JOIN "Form" f ON f.id = s."formId"
      WHERE s."formId" = ${formId} AND f."userId" = ${userId} ${textFilter}
      ORDER BY s."submittedAt" DESC, s.id DESC
      LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
  ]);

  const ids = idRows.map((row) => row.id);
  const records = await db.submission.findMany({
    where: { id: { in: ids } },
    select: submissionSelect,
  });
  const byId = new Map(records.map((record) => [record.id, record]));
  return {
    total: totalRows[0]?.count ?? 0,
    records: ids.flatMap((id) => byId.get(id) ?? []),
  };
}

export async function findSubmissionNeighbors(
  submission: { id: string; submittedAt: Date },
  formId: string,
  userId: string,
) {
  const owned = { formId, form: { userId } };
  const newerThan = {
    OR: [
      { submittedAt: { gt: submission.submittedAt } },
      { submittedAt: submission.submittedAt, id: { gt: submission.id } },
    ],
  };
  const olderThan = {
    OR: [
      { submittedAt: { lt: submission.submittedAt } },
      { submittedAt: submission.submittedAt, id: { lt: submission.id } },
    ],
  };

  const [newer, older, newerCount, total] = await Promise.all([
    db.submission.findFirst({
      where: { ...owned, ...newerThan },
      orderBy: [{ submittedAt: "asc" }, { id: "asc" }],
      select: { id: true },
    }),
    db.submission.findFirst({
      where: { ...owned, ...olderThan },
      orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
      select: { id: true },
    }),
    db.submission.count({ where: { ...owned, ...newerThan } }),
    db.submission.count({ where: owned }),
  ]);

  return {
    newerId: newer?.id ?? null,
    olderId: older?.id ?? null,
    position: newerCount + 1,
    total,
  };
}

export function findSubmissionById(
  submissionId: string,
  formId: string,
  userId: string,
) {
  return db.submission.findFirst({
    where: { id: submissionId, formId, form: { userId } },
    select: submissionSelect,
  });
}
