import { Suspense } from "react";
import { FormSettings } from "@/modules/forms/components/form-settings";

export default function FormPage(props: PageProps<"/dashboard/forms/[id]">) {
  return (
    <Suspense
      fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">Cargando...</p>}
    >
      <FormSettingsLoader params={props.params} />
    </Suspense>
  );
}

async function FormSettingsLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]">["params"];
}) {
  const { id } = await params;
  return <FormSettings formId={id} />;
}
