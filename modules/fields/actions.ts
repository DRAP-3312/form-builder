"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getValidationTranslator } from "@/i18n/server";
import { requireUser } from "@/modules/auth/session";
import { fieldInputSchema, fieldUpdateSchema, idSchema, reorderFieldsSchema } from "./schemas";
import {
  createField,
  FieldServiceError,
  removeField,
  reorderFields,
  updateField,
} from "./service";
import type { FieldActionResult } from "./types";

async function invalidDataResult(): Promise<FieldActionResult> {
  const t = await getTranslations("common");
  return { message: t("invalidData") };
}

function toErrorResult(error: unknown): FieldActionResult {
  if (error instanceof FieldServiceError) {
    return { message: error.message };
  }
  throw error;
}

function refreshDashboard() {
  revalidatePath("/dashboard", "layout");
}

export async function createFieldAction(
  formId: string,
  input: unknown,
): Promise<FieldActionResult> {
  const user = await requireUser();
  const parsedId = idSchema.safeParse(formId);
  const parsed = fieldInputSchema.safeParse(input);
  if (!parsedId.success) {
    return invalidDataResult();
  }
  if (!parsed.success) {
    const translate = await getValidationTranslator();
    const issue = parsed.error.issues[0]?.message;
    return issue ? { message: translate(issue) } : invalidDataResult();
  }

  try {
    const field = await createField(user.id, parsedId.data, parsed.data);
    refreshDashboard();
    return { field };
  } catch (error) {
    return toErrorResult(error);
  }
}

export async function updateFieldAction(
  fieldId: string,
  input: unknown,
): Promise<FieldActionResult> {
  const user = await requireUser();
  const parsedId = idSchema.safeParse(fieldId);
  const parsed = fieldUpdateSchema.safeParse(input);
  if (!parsedId.success || !parsed.success) {
    return invalidDataResult();
  }

  try {
    const field = await updateField(user.id, parsedId.data, parsed.data);
    refreshDashboard();
    return { field };
  } catch (error) {
    return toErrorResult(error);
  }
}

export async function removeFieldAction(fieldId: string): Promise<FieldActionResult> {
  const user = await requireUser();
  const parsedId = idSchema.safeParse(fieldId);
  if (!parsedId.success) {
    return invalidDataResult();
  }

  try {
    await removeField(user.id, parsedId.data);
    refreshDashboard();
    return {};
  } catch (error) {
    return toErrorResult(error);
  }
}

export async function reorderFieldsAction(
  formId: string,
  orderedFieldIds: unknown,
): Promise<FieldActionResult> {
  const user = await requireUser();
  const parsedId = idSchema.safeParse(formId);
  const parsedOrder = reorderFieldsSchema.safeParse(orderedFieldIds);
  if (!parsedId.success || !parsedOrder.success) {
    return invalidDataResult();
  }

  try {
    await reorderFields(user.id, parsedId.data, parsedOrder.data);
    refreshDashboard();
    return {};
  } catch (error) {
    return toErrorResult(error);
  }
}
