import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/modules/auth/session";
import { parseUserListQuery } from "../query";
import { getOverview, listUsers } from "../service";
import { ActivityChart } from "./activity-chart";
import { OverviewCards } from "./overview-cards";
import { TrafficSection } from "./traffic-section";
import { UserTable } from "./user-table";

type SearchParams = Record<string, string | string[] | undefined>;

export async function AdminDashboard({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requireAdmin();
  const listQuery = parseUserListQuery(await searchParams);
  const [overview, userPage] = await Promise.all([
    getOverview(admin),
    listUsers(admin, listQuery),
  ]);
  const t = await getTranslations("admin");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t("subtitle")}</p>
      </div>
      <OverviewCards overview={overview} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ActivityChart title={t("charts.registrationsTitle")} data={overview.registrationsPerDay} />
        <ActivityChart title={t("charts.submissionsTitle")} data={overview.submissionsPerDay} />
      </div>
      <TrafficSection traffic={overview.traffic} />
      <UserTable page={userPage} currentUserId={admin.id} />
    </div>
  );
}
