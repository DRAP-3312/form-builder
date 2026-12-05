import { Suspense } from "react";
import { PageContainer } from "@/components/ui/page-container";
import { SubmissionDetail } from "@/modules/submissions/components/submission-detail";

export default function ResponseDetailPage(
  props: PageProps<"/dashboard/forms/[id]/responses/[submissionId]">,
) {
  return (
    <PageContainer>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">Cargando...</p>}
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
