import "server-only";
import type { Prisma } from "@/lib/generated/prisma/client";
import { db } from "@/lib/db";
import type { FieldType } from "./types";

const fieldSelect = {
  id: true,
  type: true,
  label: true,
  description: true,
  required: true,
  config: true,
  order: true,
} satisfies Prisma.FormFieldSelect;

export type FieldRecord = Prisma.FormFieldGetPayload<{ select: typeof fieldSelect }>;

type FieldData = {
  label: string;
  description: string | null;
  required: boolean;
  config: object;
};

function toJson(config: object) {
  return config as Prisma.InputJsonValue;
}

export async function formBelongsToUser(formId: string, userId: string) {
  return (await db.form.count({ where: { id: formId, userId } })) > 0;
}

export function findActiveFieldsByForm(formId: string, userId: string) {
  return db.formField.findMany({
    where: { formId, archivedAt: null, form: { userId } },
    select: fieldSelect,
    orderBy: { order: "asc" },
  });
}

export function findActiveFieldsByFormId(formId: string) {
  return db.formField.findMany({
    where: { formId, archivedAt: null },
    select: fieldSelect,
    orderBy: { order: "asc" },
  });
}

export function findActiveFieldById(fieldId: string, userId: string) {
  return db.formField.findFirst({
    where: { id: fieldId, archivedAt: null, form: { userId } },
    select: fieldSelect,
  });
}

export function countActiveFields(formId: string) {
  return db.formField.count({ where: { formId, archivedAt: null } });
}

export function insertField(formId: string, type: FieldType, data: FieldData) {
  return db.$transaction(async (tx) => {
    const last = await tx.formField.aggregate({
      where: { formId, archivedAt: null },
      _max: { order: true },
    });
    return tx.formField.create({
      data: {
        formId,
        type,
        label: data.label,
        description: data.description,
        required: data.required,
        config: toJson(data.config),
        order: (last._max.order ?? -1) + 1,
      },
      select: fieldSelect,
    });
  });
}

export async function updateFieldById(fieldId: string, userId: string, data: FieldData) {
  const result = await db.formField.updateMany({
    where: { id: fieldId, archivedAt: null, form: { userId } },
    data: {
      label: data.label,
      description: data.description,
      required: data.required,
      config: toJson(data.config),
    },
  });
  return result.count > 0;
}

export function removeOrArchiveField(fieldId: string, userId: string) {
  return db.$transaction(async (tx) => {
    const field = await tx.formField.findFirst({
      where: { id: fieldId, archivedAt: null, form: { userId } },
      select: { id: true },
    });
    if (!field) {
      return false;
    }

    const answerCount = await tx.answer.count({ where: { fieldId } });
    if (answerCount > 0) {
      await tx.formField.update({
        where: { id: fieldId },
        data: { archivedAt: new Date() },
      });
    } else {
      await tx.formField.delete({ where: { id: fieldId } });
    }
    return true;
  });
}

export async function saveFieldOrder(orderedFieldIds: string[]) {
  await db.$transaction(
    orderedFieldIds.map((id, index) =>
      db.formField.update({ where: { id }, data: { order: index } }),
    ),
  );
}
