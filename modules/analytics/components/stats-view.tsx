import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { getFormStats } from "../service";
import { ChoiceChart } from "./choice-chart";
import { DailyChart } from "./daily-chart";

export async function StatsView({ formId }: { formId: string }) {
  const user = await requireUser();
  const stats = await getFormStats(user.id, formId);
  if (!stats) {
    notFound();
  }
  const t = await getTranslations("analytics");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/forms/${formId}`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("title")}
          </h1>
          <a
            href={`/api/forms/${formId}/export`}
            download
            className={getButtonClassName("ghost")}
          >
            {t("downloadCsv")}
          </a>
        </div>
      </div>

      <section aria-labelledby="total-title" className="flex flex-col gap-1">
        <h2
          id="total-title"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          {t("total")}
        </h2>
        <p className="text-4xl font-semibold tracking-tight">
          {stats.totalSubmissions}
        </p>
      </section>

      <section aria-labelledby="daily-title" className="flex flex-col gap-3">
        <h2 id="daily-title" className="text-lg font-medium">
          {t("daily")}
        </h2>
        <DailyChart data={stats.daily} />
      </section>

      <section aria-labelledby="choices-title" className="flex flex-col gap-6">
        <h2 id="choices-title" className="text-lg font-medium">
          {t("choices")}
        </h2>
        {stats.choices.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t("noChoices")}
          </p>
        ) : (
          stats.choices.map((choice) => (
            <article key={choice.fieldId} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">{choice.label}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {t("answered", { count: choice.answered })}
              </p>
              <ChoiceChart options={choice.options} />
            </article>
          ))
        )}
      </section>
    </div>
  );
}
