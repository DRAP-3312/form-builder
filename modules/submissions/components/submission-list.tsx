import Link from "next/link";
import { requireUser } from "@/modules/auth/session";
import { listSubmissions } from "../service";
import { formatAnswerValue } from "../format";

const dateTimeFormatter = new Intl.DateTimeFormat("es", {
  dateStyle: "medium",
  timeStyle: "short",
});

export async function SubmissionList({ formId }: { formId: string }) {
  const user = await requireUser();
  const submissions = await listSubmissions(user.id, formId);

  if (submissions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
        Todavía no hay respuestas.
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {submissions.map((submission) => (
        <li key={submission.id}>
          <Link
            href={`/dashboard/forms/${formId}/responses/${submission.id}`}
            className="flex flex-col gap-1 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900"
          >
            <span className="text-sm font-medium">
              {dateTimeFormatter.format(new Date(submission.submittedAt))}
            </span>
            <span className="truncate text-sm text-zinc-600 dark:text-zinc-400">
              {submission.preview.length === 0
                ? "Sin respuestas"
                : submission.preview
                    .map((answer) => `${answer.label}: ${formatAnswerValue(answer.value)}`)
                    .join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
