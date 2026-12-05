import "server-only";
import type { Prisma } from "@/lib/generated/prisma/client";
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

export function insertSubmission(formId: string, answers: NewAnswerData[]) {
  return db.submission.create({
    data: {
      formId,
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

export function findSubmissionsByForm(formId: string, userId: string) {
  return db.submission.findMany({
    where: { formId, form: { userId } },
    select: submissionSelect,
    orderBy: { submittedAt: "desc" },
  });
}

export function findSubmissionById(submissionId: string, formId: string, userId: string) {
  return db.submission.findFirst({
    where: { id: submissionId, formId, form: { userId } },
    select: submissionSelect,
  });
}
