import { notFound } from "next/navigation";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { requireUser } from "@/modules/auth/session";
import { BuilderApp } from "@/modules/builder/components/builder-app";
import { listFields } from "@/modules/fields/service";
import { getForm } from "@/modules/forms/service";

export default function BuilderPage(props: PageProps<"/dashboard/forms/[id]/builder">) {
  const t = useTranslations("builder");

  return (
    <Suspense
      fallback={
        <p className="px-6 py-8 text-sm text-zinc-600 dark:text-zinc-400">
          {t("loading")}
        </p>
      }
    >
      <BuilderLoader params={props.params} />
    </Suspense>
  );
}

async function BuilderLoader({
  params,
}: {
  params: PageProps<"/dashboard/forms/[id]/builder">["params"];
}) {
  const { id } = await params;
  const user = await requireUser();
  const form = await getForm(user.id, id);
  if (!form) {
    notFound();
  }
  const fields = await listFields(user.id, id);

  return <BuilderApp form={form} initialFields={fields} />;
}
