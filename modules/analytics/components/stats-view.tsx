import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { getFormTraffic } from "@/modules/traffic/service";
import { getFormStats } from "../service";
import { ChoiceChart } from "./choice-chart";
import { DailyChart } from "./daily-chart";

export async function StatsView({ formId }: { formId: string }) {
  const user = await requireUser();
  const stats = await getFormStats(user.id, formId);
  if (!stats) {
    notFound();
  }
  const traffic = await getFormTraffic(user.id, formId);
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

      {traffic ? (
        <section aria-labelledby="traffic-title" className="flex flex-col gap-3">
          <h2 id="traffic-title" className="text-lg font-medium">
            {t("traffic.title", { days: traffic.windowDays })}
          </h2>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { id: "views", label: t("traffic.views"), value: String(traffic.views) },
              { id: "visitors", label: t("traffic.visitors"), value: String(traffic.uniqueVisitors) },
              { id: "responses", label: t("traffic.responses"), value: String(traffic.responses) },
              {
                id: "rate",
                label: t("traffic.rate"),
                value: traffic.responseRate === null ? "—" : `${traffic.responseRate}%`,
              },
            ].map((card) => (
              <div
                key={card.id}
                className="flex flex-col gap-1 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800"
              >
                <dt className="text-xs text-zinc-600 dark:text-zinc-400">{card.label}</dt>
                <dd className="text-2xl font-semibold tracking-tight">{card.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t("traffic.hint")}</p>
        </section>
      ) : null}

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
