import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/modules/auth/session";
import { formatAnswerValue } from "../format";
import { getSubmission } from "../service";

const dateTimeFormatter = new Intl.DateTimeFormat("es", {
  dateStyle: "long",
  timeStyle: "short",
});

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

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/forms/${formId}/responses`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          ← Volver a las respuestas
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Respuesta</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Enviada el {dateTimeFormatter.format(new Date(submission.submittedAt))}
        </p>
      </div>
      {submission.answers.length === 0 ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Esta respuesta no tiene valores.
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
