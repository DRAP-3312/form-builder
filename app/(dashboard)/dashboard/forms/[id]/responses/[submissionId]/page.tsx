import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { SubmissionDetail } from "@/modules/submissions/components/submission-detail";

export default function ResponseDetailPage(
  props: PageProps<"/dashboard/forms/[id]/responses/[submissionId]">,
) {
  const common = useTranslations("common");

  return (
    <PageContainer wide>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">{common("loading")}</p>}
      >
        <ResponseDetailLoader params={props.params} />
      </Suspense>
    </PageContainer>
  );
}

async function ResponseDetailLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]/responses/[submissionId]">["params"];
}) {
  const { id, submissionId } = await params;
  return <SubmissionDetail formId={id} submissionId={submissionId} />;
}
