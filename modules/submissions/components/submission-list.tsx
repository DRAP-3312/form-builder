import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { formatAnswerValue } from "../format";
import { listSubmissions } from "../service";
import type { SubmissionListQuery } from "../types";

function pageHref(formId: string, query: string, page: number) {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const search = params.toString();
  const base = `/dashboard/forms/${formId}/responses`;
  return search ? `${base}?${search}` : base;
}

export async function SubmissionList({
  formId,
  listQuery,
}: {
  formId: string;
  listQuery: SubmissionListQuery;
}) {
  const user = await requireUser();
  const result = await listSubmissions(user.id, formId, listQuery);
  const t = await getTranslations("submissions.list");
  const format = await getFormatter();
  const listPath = `/dashboard/forms/${formId}/responses`;
  const hasAnySubmission = result.total > 0 || result.query !== "";

  if (!hasAnySubmission) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
        {t("empty")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <form
          action={listPath}
          method="get"
          role="search"
          className="flex w-full flex-wrap items-end gap-2 sm:w-auto"
        >
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-zinc-600 sm:flex-none dark:text-zinc-400">
            {t("searchLabel")}
            <input
              type="search"
              name="q"
              defaultValue={result.query}
              maxLength={100}
              className="h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-base sm:w-64 sm:text-sm text-foreground dark:border-zinc-700"
            />
          </label>
          <button type="submit" className={getButtonClassName("primary")}>
            {t("searchButton")}
          </button>
          {result.query ? (
            <Link href={listPath} className={getButtonClassName("ghost")}>
              {t("clear")}
            </Link>
          ) : null}
        </form>
        <a
          href={`/api/forms/${formId}/export`}
          download
          className={getButtonClassName("ghost")}
        >
          {t("downloadCsv")}
        </a>
      </div>

      <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
        {result.query
          ? t("resultsFor", { count: result.total, query: result.query })
          : t("total", { count: result.total })}
      </p>

      {result.items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          {t("noResults")}
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {result.items.map((submission) => (
            <li key={submission.id}>
              <Link
                href={`/dashboard/forms/${formId}/responses/${submission.id}`}
                className="flex flex-col gap-1 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <span className="text-sm font-medium">
                  {format.dateTime(new Date(submission.submittedAt), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
                <span className="truncate text-sm text-zinc-600 dark:text-zinc-400">
                  {submission.preview.length === 0
                    ? t("noAnswers")
                    : submission.preview
                        .map(
                          (answer) =>
                            `${answer.label}: ${formatAnswerValue(answer.value)}`,
                        )
                        .join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result.pageCount > 1 ? (
        <nav
          aria-label={t("pagination")}
          className="grid grid-cols-[1fr_auto_1fr] items-center gap-3"
        >
          <div>
            {result.page > 1 ? (
              <Link
                href={pageHref(formId, result.query, result.page - 1)}
                rel="prev"
                className={getButtonClassName("ghost")}
              >
                {t("previousPage")}
              </Link>
            ) : null}
          </div>
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {t("pageOf", { page: result.page, pages: result.pageCount })}
          </span>
          <div className="flex justify-end">
            {result.page < result.pageCount ? (
              <Link
                href={pageHref(formId, result.query, result.page + 1)}
                rel="next"
                className={getButtonClassName("ghost")}
              >
                {t("nextPage")}
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
