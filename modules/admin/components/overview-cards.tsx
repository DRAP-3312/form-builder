import { getTranslations } from "next-intl/server";
import type { AdminOverviewDTO } from "../types";

export async function OverviewCards({ overview }: { overview: AdminOverviewDTO }) {
  const t = await getTranslations("admin.overview");
  const cards = [
    { id: "users", label: t("users"), value: overview.totalUsers },
    { id: "newUsers", label: t("newUsers"), value: overview.newUsersLast7Days },
    { id: "blocked", label: t("blocked"), value: overview.bannedUsers },
    { id: "forms", label: t("forms"), value: overview.totalForms },
    { id: "published", label: t("published"), value: overview.publishedForms },
    { id: "submissions", label: t("submissions"), value: overview.totalSubmissions },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
  );
}
