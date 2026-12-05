import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublicForm } from "@/modules/forms/service";
import { PublicForm } from "@/modules/submissions/components/public-form";

export default function PublicFormPage(props: PageProps<"/f/[slug]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 py-10">
      <Suspense
        fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">Cargando...</p>}
      >
        <PublicFormLoader params={props.params} />
      </Suspense>
    </main>
  );
}

async function PublicFormLoader({ params }: { params: PageProps<"/f/[slug]">["params"] }) {
  const { slug } = await params;
  const form = await getPublicForm(slug);
  if (!form) {
    notFound();
  }

  if (form.status === "CLOSED") {
    return (
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{form.title}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Este formulario ya no acepta respuestas.
        </p>
      </div>
    );
  }

  return (
    <PublicForm
      slug={slug}
      title={form.title}
      description={form.description}
      fields={form.fields}
      theme={form.theme}
    />
  );
}
