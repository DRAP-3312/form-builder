import Link from "next/link";
import { notFound } from "next/navigation";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { getFormStats } from "../service";
import { ChoiceChart } from "./choice-chart";
import { DailyChart } from "./daily-chart";

export async function StatsView({ formId }: { formId: string }) {
  const user = await requireUser();
  const stats = await getFormStats(user.id, formId);
  if (!stats) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/forms/${formId}`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          ← Configuración del formulario
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Estadísticas</h1>
          <a
            href={`/api/forms/${formId}/export`}
            download
            className={getButtonClassName("ghost")}
          >
            Descargar CSV
          </a>
        </div>
      </div>

      <section aria-labelledby="total-title" className="flex flex-col gap-1">
        <h2 id="total-title" className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Total de respuestas
        </h2>
        <p className="text-4xl font-semibold tracking-tight">{stats.totalSubmissions}</p>
      </section>

      <section aria-labelledby="daily-title" className="flex flex-col gap-3">
        <h2 id="daily-title" className="text-lg font-medium">
          Respuestas por día
        </h2>
        <DailyChart data={stats.daily} />
      </section>

      <section aria-labelledby="choices-title" className="flex flex-col gap-6">
        <h2 id="choices-title" className="text-lg font-medium">
          Preguntas de selección
        </h2>
        {stats.choices.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Este formulario no tiene preguntas de selección.
          </p>
        ) : (
          stats.choices.map((choice) => (
            <article key={choice.fieldId} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">{choice.label}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {choice.answered} {choice.answered === 1 ? "respuesta" : "respuestas"}
              </p>
              <ChoiceChart options={choice.options} />
            </article>
          ))
        )}
      </section>
    </div>
  );
}
