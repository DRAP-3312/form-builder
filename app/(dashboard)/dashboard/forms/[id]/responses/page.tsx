import Link from "next/link";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { parseSubmissionListQuery } from "@/modules/submissions/query";
import { SubmissionList } from "@/modules/submissions/components/submission-list";

export default function ResponsesPage(
  props: PageProps<"/dashboard/forms/[id]/responses">,
) {
  const common = useTranslations("common");

  return (
    <PageContainer wide>
      <Suspense
        fallback={
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {common("loading")}
          </p>
        }
      >
        <ResponsesLoader
          params={props.params}
          searchParams={props.searchParams}
        />
      </Suspense>
    </PageContainer>
  );
}

async function ResponsesLoader({
  params,
  searchParams,
}: {
  params: PageProps<"/dashboard/forms/[id]/responses">["params"];
  searchParams: PageProps<"/dashboard/forms/[id]/responses">["searchParams"];
}) {
  const { id } = await params;
  const listQuery = parseSubmissionListQuery(await searchParams);
  const t = await getTranslations("submissions.list");

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/forms/${id}`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
      </div>
      <SubmissionList formId={id} listQuery={listQuery} />
    </section>
  );
}
