"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/modules/auth/session";
import {
  formDetailsSchema,
  formIdSchema,
  formLimitSchema,
  formStatusSchema,
  formThemeSchema,
} from "./schemas";
import {
  changeFormStatus,
  createForm,
  FormServiceError,
  removeForm,
  updateForm,
  updateFormLimit,
  updateFormTheme,
} from "./service";
import type { FormActionResult } from "./types";

async function invalidDataResult(): Promise<FormActionResult> {
  const t = await getTranslations("common");
  return { message: t("invalidData") };
}

function toErrorResult(error: unknown): FormActionResult {
  if (error instanceof FormServiceError) {
    return { message: error.message };
  }
  throw error;
}

function refreshDashboard() {
  revalidatePath("/dashboard", "layout");
}

export async function createFormAction(input: unknown): Promise<FormActionResult> {
  const user = await requireUser();
  const parsed = formDetailsSchema.safeParse(input);
  if (!parsed.success) {
    return invalidDataResult();
  }

  let formId: string;
  try {
    const form = await createForm(user.id, parsed.data, user.isAdmin);
    formId = form.id;
  } catch (error) {
    return toErrorResult(error);
  }

  refreshDashboard();
  redirect(`/dashboard/forms/${formId}/builder`);
}

export async function updateFormAction(
  formId: string,
  input: unknown,
): Promise<FormActionResult> {
  const user = await requireUser();
  const parsedId = formIdSchema.safeParse(formId);
  const parsed = formDetailsSchema.safeParse(input);
  if (!parsedId.success || !parsed.success) {
    return invalidDataResult();
  }

  try {
    await updateForm(user.id, parsedId.data, parsed.data);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshDashboard();
  return {};
}

export async function updateFormThemeAction(
  formId: string,
  input: unknown,
): Promise<FormActionResult> {
  const user = await requireUser();
  const parsedId = formIdSchema.safeParse(formId);
  const parsed = formThemeSchema.safeParse(input);
  if (!parsedId.success || !parsed.success) {
    return invalidDataResult();
  }

  try {
    await updateFormTheme(user.id, parsedId.data, parsed.data);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshDashboard();
  return {};
}

export async function updateFormLimitAction(
  formId: string,
  input: unknown,
): Promise<FormActionResult> {
  const user = await requireUser();
  const parsedId = formIdSchema.safeParse(formId);
  const parsed = formLimitSchema.safeParse(input);
  if (!parsedId.success || !parsed.success) {
    return invalidDataResult();
  }

  try {
    await updateFormLimit(user.id, parsedId.data, parsed.data);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshDashboard();
  return {};
}

export async function changeFormStatusAction(
  formId: string,
  status: unknown,
): Promise<FormActionResult> {
  const user = await requireUser();
  const parsedId = formIdSchema.safeParse(formId);
  const parsedStatus = formStatusSchema.safeParse(status);
  if (!parsedId.success || !parsedStatus.success) {
    return invalidDataResult();
  }

  try {
    await changeFormStatus(user.id, parsedId.data, parsedStatus.data, user.isAdmin);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshDashboard();
  return {};
}

export async function deleteFormAction(formId: string): Promise<FormActionResult> {
  const user = await requireUser();
  const parsedId = formIdSchema.safeParse(formId);
  if (!parsedId.success) {
    return invalidDataResult();
  }

  try {
    await removeForm(user.id, parsedId.data);
  } catch (error) {
    return toErrorResult(error);
  }

  refreshDashboard();
  redirect("/dashboard");
}
