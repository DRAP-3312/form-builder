"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fieldTypeDefinitions } from "@/modules/fields/registry";
import type { FormFieldDTO } from "@/modules/fields/types";
import { useBuilderStore } from "../store-context";
import { ConfigEditor } from "./config-editor";

export function PropertyPanel() {
  const field = useBuilderStore((state) =>
    state.fields.find((item) => item.id === state.selectedFieldId),
  );

  const isAdding = useBuilderStore((state) => state.isAdding);

  return (
    <section aria-labelledby="properties-title" className="flex flex-col gap-4">
      <h2
        id="properties-title"
        className="text-sm font-semibold uppercase tracking-wide text-zinc-500"
      >
        Propiedades
      </h2>
      {isAdding ? (
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          Creando campo...
        </p>
      ) : field ? (
        <FieldSettings key={field.id} field={field} />
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Selecciona un campo para editar su pregunta y su configuración.
        </p>
      )}
    </section>
  );
}

function FieldSettings({ field }: { field: FormFieldDTO }) {
  const updateField = useBuilderStore((state) => state.updateField);
  const removeField = useBuilderStore((state) => state.removeField);
  const fieldError = useBuilderStore((state) => state.fieldErrors[field.id]);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Tipo: {fieldTypeDefinitions[field.type].label}
      </p>
      <Field label="Pregunta" htmlFor={`label-${field.id}`}>
        <Input
          id={`label-${field.id}`}
          value={field.label}
          onChange={(event) => updateField(field.id, { label: event.target.value })}
        />
      </Field>
      <Field label="Descripción (opcional)" htmlFor={`description-${field.id}`}>
        <Textarea
          id={`description-${field.id}`}
          className="min-h-16"
          value={field.description ?? ""}
          onChange={(event) => updateField(field.id, { description: event.target.value })}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={field.required}
          onChange={(event) => updateField(field.id, { required: event.target.checked })}
          className="size-4 accent-foreground"
        />
        Campo obligatorio
      </label>
      <ConfigEditor field={field} onChange={(config) => updateField(field.id, { config })} />
      {fieldError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {fieldError}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        {confirmingRemoval ? (
          <>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Si el campo ya tiene respuestas, se archivará y dejará de mostrarse en el
              formulario.
            </p>
            <div className="flex gap-2">
              <Button variant="danger" onClick={() => void removeField(field.id)}>
                Sí, eliminar
              </Button>
              <Button variant="ghost" onClick={() => setConfirmingRemoval(false)}>
                Cancelar
              </Button>
            </div>
          </>
        ) : (
          <div>
            <Button variant="ghost" onClick={() => setConfirmingRemoval(true)}>
              Eliminar campo
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
