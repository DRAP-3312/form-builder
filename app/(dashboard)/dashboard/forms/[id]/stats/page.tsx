import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { StatsView } from "@/modules/analytics/components/stats-view";

export default function StatsPage(props: PageProps<"/dashboard/forms/[id]/stats">) {
  const common = useTranslations("common");

  return (
    <PageContainer wide>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">{common("loading")}</p>}
      >
        <StatsLoader params={props.params} />
      </Suspense>
    </PageContainer>
  );
}

async function StatsLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]/stats">["params"];
}) {
  const { id } = await params;
  return <StatsView formId={id} />;
}
