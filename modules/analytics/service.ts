import "server-only";
import { getTranslations } from "next-intl/server";
import type { AnswerValue } from "@/modules/fields/types";
import { listFields } from "@/modules/fields/service";
import { getForm } from "@/modules/forms/service";
import { countByDay, countOptions } from "./calculations";
import { buildCsv, formatCsvValue } from "./csv";
import { findSubmissionsForAnalytics } from "./repository";
import type { ChoiceStatDTO, CsvExportDTO, FormStatsDTO } from "./types";

export async function getFormStats(
  userId: string,
  formId: string,
): Promise<FormStatsDTO | null> {
  const form = await getForm(userId, formId);
  if (!form) {
    return null;
  }

  const [fields, submissions] = await Promise.all([
    listFields(userId, formId),
    findSubmissionsForAnalytics(formId, userId),
  ]);

  const choices = fields.flatMap<ChoiceStatDTO>((field) => {
    if (
      field.type !== "SINGLE_CHOICE" &&
      field.type !== "MULTIPLE_CHOICE" &&
      field.type !== "DROPDOWN"
    ) {
      return [];
    }
    const values = submissions.flatMap((submission) =>
      submission.answers
        .filter((answer) => answer.fieldId === field.id)
        .map((answer) => answer.value as AnswerValue),
    );
    return [{ fieldId: field.id, label: field.label, ...countOptions(field.config.options, values) }];
  });

  return {
    totalSubmissions: submissions.length,
    daily: countByDay(
      submissions.map((submission) => submission.submittedAt),
      new Date(),
    ),
    choices,
  };
}

export async function exportFormCsv(
  userId: string,
  formId: string,
): Promise<CsvExportDTO | null> {
  const form = await getForm(userId, formId);
  if (!form) {
    return null;
  }

  const [fields, submissions] = await Promise.all([
    listFields(userId, formId),
    findSubmissionsForAnalytics(formId, userId),
  ]);

  const t = await getTranslations("analytics.csv");
  const headers = [t("id"), t("submittedAt"), ...fields.map((field) => field.label)];
  const rows = submissions.map((submission) => {
    const valuesByField = new Map(
      submission.answers.map((answer) => [answer.fieldId, answer.value as AnswerValue]),
    );
    return [
      submission.id,
      submission.submittedAt.toISOString(),
      ...fields.map((field) => formatCsvValue(valuesByField.get(field.id))),
    ];
  });

  return { filename: `${form.slug}-respuestas.csv`, content: buildCsv(headers, rows) };
}
