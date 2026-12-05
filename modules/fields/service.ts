import "server-only";
import { getTranslations } from "next-intl/server";
import { getValidationTranslator } from "@/i18n/server";
import { fieldConfigSchemas } from "./config-schemas";
import { toFieldDTO } from "./dto";
import { MAX_FIELDS_PER_FORM } from "./registry";
import {
  countActiveFields,
  findActiveFieldById,
  findActiveFieldsByForm,
  findActiveFieldsByFormId,
  formBelongsToUser,
  insertField,
  removeOrArchiveField,
  saveFieldOrder,
  updateFieldById,
} from "./repository";
import type { FieldInput, FieldUpdateInput, FormFieldDTO } from "./types";

export class FieldServiceError extends Error {}

async function fieldError(key: "formNotFound" | "fieldNotFound" | "order") {
  const t = await getTranslations("fields.errors");
  return new FieldServiceError(t(key));
}

const formNotFoundError = () => fieldError("formNotFound");
const fieldNotFoundError = () => fieldError("fieldNotFound");

export async function listFields(userId: string, formId: string): Promise<FormFieldDTO[]> {
  const records = await findActiveFieldsByForm(formId, userId);
  return records.map(toFieldDTO);
}

export async function listActiveFields(formId: string): Promise<FormFieldDTO[]> {
  const records = await findActiveFieldsByFormId(formId);
  return records.map(toFieldDTO);
}

export async function countFields(userId: string, formId: string) {
  if (!(await formBelongsToUser(formId, userId))) {
    throw await formNotFoundError();
  }
  return countActiveFields(formId);
}

export async function createField(
  userId: string,
  formId: string,
  input: FieldInput,
): Promise<FormFieldDTO> {
  if (!(await formBelongsToUser(formId, userId))) {
    throw await formNotFoundError();
  }
  if ((await countActiveFields(formId)) >= MAX_FIELDS_PER_FORM) {
    const t = await getTranslations("fields.errors");
    throw new FieldServiceError(t("limit", { max: MAX_FIELDS_PER_FORM }));
  }

  const record = await insertField(formId, input.type, {
    label: input.label,
    description: input.description || null,
    required: input.required,
    config: input.config,
  });
  return toFieldDTO(record);
}

export async function updateField(
  userId: string,
  fieldId: string,
  input: FieldUpdateInput,
): Promise<FormFieldDTO> {
  const existing = await findActiveFieldById(fieldId, userId);
  if (!existing) {
    throw await fieldNotFoundError();
  }

  const config = fieldConfigSchemas[existing.type].safeParse(input.config);
  if (!config.success) {
    const translate = await getValidationTranslator();
    throw new FieldServiceError(
      translate(config.error.issues[0]?.message ?? "configInvalid"),
    );
  }

  const updated = await updateFieldById(fieldId, userId, {
    label: input.label,
    description: input.description || null,
    required: input.required,
    config: config.data,
  });
  if (!updated) {
    throw await fieldNotFoundError();
  }

  const record = await findActiveFieldById(fieldId, userId);
  if (!record) {
    throw await fieldNotFoundError();
  }
  return toFieldDTO(record);
}

export async function removeField(userId: string, fieldId: string) {
  const removed = await removeOrArchiveField(fieldId, userId);
  if (!removed) {
    throw await fieldNotFoundError();
  }
}

export async function reorderFields(
  userId: string,
  formId: string,
  orderedFieldIds: string[],
) {
  const current = await findActiveFieldsByForm(formId, userId);
  const currentIds = new Set(current.map((field) => field.id));
  const requestedIds = new Set(orderedFieldIds);

  const sameFields =
    currentIds.size === orderedFieldIds.length &&
    requestedIds.size === orderedFieldIds.length &&
    orderedFieldIds.every((id) => currentIds.has(id));
  if (!sameFields) {
    throw await fieldError("order");
  }

  await saveFieldOrder(orderedFieldIds);
}
