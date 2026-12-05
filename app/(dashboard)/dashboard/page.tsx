import { Suspense } from "react";
import { requireUser } from "@/modules/auth/session";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-600 dark:text-zinc-400">Cargando...</p>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await requireUser();

  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold tracking-tight">Hola, {user.name}</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Aquí aparecerán tus formularios.
      </p>
    </section>
  );
}
