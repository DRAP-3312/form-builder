import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { requireUser } from "@/modules/auth/session";
import { formatAnswerValue } from "../format";
import { getSubmission } from "../service";

type SubmissionDetailProps = {
  formId: string;
  submissionId: string;
};

export async function SubmissionDetail({ formId, submissionId }: SubmissionDetailProps) {
  const user = await requireUser();
  const submission = await getSubmission(user.id, formId, submissionId);
  if (!submission) {
    notFound();
  }
  const t = await getTranslations("submissions.detail");
  const format = await getFormatter();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/forms/${formId}/responses`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("sentAt", {
            date: format.dateTime(new Date(submission.submittedAt), {
              dateStyle: "long",
              timeStyle: "short",
            }),
          })}
        </p>
      </div>
      {submission.answers.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("noValues")}
        </p>
      ) : (
        <dl className="flex flex-col gap-4">
          {submission.answers.map((answer) => (
            <div key={answer.fieldId} className="flex flex-col gap-1">
              <dt className="text-sm font-medium">{answer.label}</dt>
              <dd className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                {formatAnswerValue(answer.value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
