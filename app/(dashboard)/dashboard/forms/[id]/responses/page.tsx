import Link from "next/link";
import { Suspense } from "react";
import { PageContainer } from "@/components/ui/page-container";
import { SubmissionList } from "@/modules/submissions/components/submission-list";

export default function ResponsesPage(props: PageProps<"/dashboard/forms/[id]/responses">) {
  return (
    <PageContainer>
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">Cargando...</p>}
      >
        <ResponsesLoader params={props.params} />
      </Suspense>
    </PageContainer>
  );
}

async function ResponsesLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]/responses">["params"];
}) {
  const { id } = await params;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/forms/${id}`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          ← Configuración del formulario
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Respuestas</h1>
      </div>
      <SubmissionList formId={id} />
    </section>
  );
}
