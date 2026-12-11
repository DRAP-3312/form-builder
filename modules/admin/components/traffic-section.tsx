import { getTranslations } from "next-intl/server";
import type { AdminTrafficDTO } from "../types";
import { ActivityChart } from "./activity-chart";

export async function TrafficSection({ traffic }: { traffic: AdminTrafficDTO }) {
  const t = await getTranslations("admin.traffic");
  const cards = [
    { id: "visits", label: t("visits"), value: traffic.totalVisits },
    { id: "visitors", label: t("visitors"), value: traffic.uniqueVisitors },
    { id: "returning", label: t("returning"), value: traffic.returningVisitors },
  ];
  const demoCards = [
    { id: "logins", label: t("demo.logins"), value: traffic.demoLogins },
    { id: "visitors", label: t("demo.visitors"), value: traffic.demoVisitors },
  ];

  return (
    <section aria-labelledby="traffic-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="traffic-title" className="text-lg font-medium">
          {t("title")}
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("subtitle")}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <dl className="grid grid-cols-1 gap-3 min-[30rem]:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col gap-1 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800"
            >
              <dt className="text-xs text-zinc-600 dark:text-zinc-400">{card.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight">{card.value}</dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.page")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.visits")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.visitors")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {traffic.byPage.map((row) => (
                <tr key={row.page}>
                  <th scope="row" className="px-4 py-2 font-normal">{t(`pages.${row.page}`)}</th>
                  <td className="px-4 py-2">{row.visits}</td>
                  <td className="px-4 py-2">{row.visitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-zinc-600 dark:text-zinc-400">{t("returningHint")}</p>

      <div className="grid gap-6 lg:grid-cols-2">
        <ActivityChart title={t("visitsChart")} data={traffic.visitsPerDay} />
        <ActivityChart title={t("visitorsChart")} data={traffic.visitorsPerDay} />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-medium">{t("demo.title")}</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("demo.subtitle")}</p>
        </div>
        <dl className="grid max-w-md grid-cols-2 gap-3">
          {demoCards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col gap-1 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800"
            >
              <dt className="text-xs text-zinc-600 dark:text-zinc-400">{card.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight">{card.value}</dd>
            </div>
          ))}
        </dl>
        <ActivityChart title={t("demo.chart")} data={traffic.demoLoginsPerDay} />
      </div>

      <p className="text-xs text-zinc-600 dark:text-zinc-400">{t("privacy")}</p>
    </section>
  );
}
