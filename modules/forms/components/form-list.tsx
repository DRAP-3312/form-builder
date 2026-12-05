import Link from "next/link";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { listForms } from "../service";
import type { FormDTO } from "../types";
import { StatusBadge } from "./status-badge";

const dateFormatter = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export async function FormList() {
  const user = await requireUser();
  const forms = await listForms(user.id);

  if (forms.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Todavía no tienes formularios.
        </p>
        <Link href="/dashboard/forms/new" className={getButtonClassName("primary")}>
          Crear tu primer formulario
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {forms.map((form) => (
        <FormListItem key={form.id} form={form} />
      ))}
    </ul>
  );
}

function FormListItem({ form }: { form: FormDTO }) {
  return (
    <li className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/forms/${form.id}`}
            className="truncate font-medium hover:underline"
          >
            {form.title}
          </Link>
          <StatusBadge status={form.status} />
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {form.responseCount} {form.responseCount === 1 ? "respuesta" : "respuestas"} ·
          Actualizado {dateFormatter.format(new Date(form.updatedAt))}
        </p>
      </div>
      {form.status === "PUBLISHED" ? (
        <Link
          href={`/f/${form.slug}`}
          className="text-sm font-medium text-foreground underline"
        >
          /f/{form.slug}
        </Link>
      ) : null}
    </li>
  );
}
