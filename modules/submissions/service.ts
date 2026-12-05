import "server-only";
import { getTranslations } from "next-intl/server";
import { validateSubmission } from "@/modules/fields/answer-schema";
import { getPublicForm } from "@/modules/forms/service";
import { toSubmissionDetailDTO, toSubmissionSummaryDTO } from "./dto";
import { findSubmissionById, findSubmissionsByForm, insertSubmission } from "./repository";
import type { SubmissionDetailDTO, SubmissionSummaryDTO, SubmitFormResult } from "./types";

const MAX_PAYLOAD_LENGTH = 50_000;

function payloadLength(values: unknown) {
  try {
    return JSON.stringify(values)?.length ?? 0;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

export async function submitPublicForm(
  slug: string,
  values: unknown,
  honeypot: string,
): Promise<SubmitFormResult> {
  const t = await getTranslations("submissions.errors");
  if (honeypot.trim() !== "") {
    return { success: true };
  }
  if (payloadLength(values) > MAX_PAYLOAD_LENGTH) {
    return { success: false, message: t("tooLong") };
  }

  const form = await getPublicForm(slug);
  if (!form) {
    return { success: false, message: t("notFound") };
  }
  if (form.status !== "PUBLISHED") {
    return { success: false, message: t("closed") };
  }

  const validation = validateSubmission(form.fields, values);
  if (!validation.success) {
    return { success: false, errors: validation.errors };
  }

  const answers = form.fields.flatMap((field) => {
    const value = validation.values[field.id];
    return value === undefined
      ? []
      : [{ fieldId: field.id, fieldLabel: field.label, fieldType: field.type, value }];
  });
  await insertSubmission(form.id, answers);
  return { success: true };
}

export async function listSubmissions(
  userId: string,
  formId: string,
): Promise<SubmissionSummaryDTO[]> {
  const records = await findSubmissionsByForm(formId, userId);
  return records.map(toSubmissionSummaryDTO);
}

export async function getSubmission(
  userId: string,
  formId: string,
  submissionId: string,
): Promise<SubmissionDetailDTO | null> {
  const record = await findSubmissionById(submissionId, formId, userId);
  return record ? toSubmissionDetailDTO(record) : null;
}
