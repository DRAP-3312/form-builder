"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteFormAction } from "../actions";

export function DeleteFormButton({ formId }: { formId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const confirmDelete = () => {
    setServerError(null);
    startTransition(async () => {
      const result = await deleteFormAction(formId);
      if (result?.message) {
        setServerError(result.message);
        setConfirming(false);
      }
    });
  };

  if (!confirming) {
    return (
      <Button variant="ghost" onClick={() => setConfirming(true)}>
        Eliminar formulario
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Se eliminarán el formulario y todas sus respuestas. Esta acción no se puede
        deshacer.
      </p>
      <div className="flex gap-2">
        <Button variant="danger" disabled={isPending} onClick={confirmDelete}>
          {isPending ? "Eliminando..." : "Sí, eliminar"}
        </Button>
        <Button variant="ghost" disabled={isPending} onClick={() => setConfirming(false)}>
          Cancelar
        </Button>
      </div>
      {serverError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
    </div>
  );
}
