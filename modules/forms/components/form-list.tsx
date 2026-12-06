import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { listForms } from "../service";
import { StatusBadge } from "./status-badge";

export async function FormList() {
  const user = await requireUser();
  const forms = await listForms(user.id);
  const t = await getTranslations("forms.list");
  const format = await getFormatter();

  if (forms.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("empty")}</p>
        <Link
          href="/dashboard/forms/new"
          className={getButtonClassName("primary")}
        >
          {t("createFirst")}
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {forms.map((form) => (
        <li
          key={form.id}
          className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/forms/${form.id}`}
                className="truncate font-medium hover:underline"
              >
                {form.title}
              </Link>
              <StatusBadge status={form.status} />
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("responses", { count: form.responseCount })} ·{" "}
              {t("updated", {
                date: format.dateTime(new Date(form.updatedAt), {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link
              href={`/dashboard/forms/${form.id}/builder`}
              className="text-zinc-600 hover:underline dark:text-zinc-400"
            >
              {t("editQuestions")}
            </Link>
            <Link
              href={`/dashboard/forms/${form.id}/responses`}
              className="text-zinc-600 hover:underline dark:text-zinc-400"
            >
              {t("viewResponses")}
            </Link>
            {form.status === "PUBLISHED" ? (
              <Link
                href={`/f/${form.slug}`}
                className="font-medium text-foreground underline"
              >
                /f/{form.slug}
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
