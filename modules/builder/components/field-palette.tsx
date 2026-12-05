"use client";

import { fieldTypeDefinitions, MAX_FIELDS_PER_FORM } from "@/modules/fields/registry";
import { FIELD_TYPES } from "@/modules/fields/types";
import { useBuilderStore } from "../store-context";

export function FieldPalette() {
  const addField = useBuilderStore((state) => state.addField);
  const isAdding = useBuilderStore((state) => state.isAdding);
  const fieldCount = useBuilderStore((state) => state.fields.length);
  const isFull = fieldCount >= MAX_FIELDS_PER_FORM;

  return (
    <section aria-labelledby="palette-title" className="flex flex-col gap-3">
      <h2 id="palette-title" className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Agregar campo
      </h2>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {FIELD_TYPES.map((type) => {
          const definition = fieldTypeDefinitions[type];
          return (
            <li key={type}>
              <button
                type="button"
                disabled={isAdding || isFull}
                onClick={() => void addField(type)}
                className="flex w-full flex-col items-start rounded-md border border-zinc-200 px-3 py-2 text-left transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <span className="text-sm font-medium">{definition.label}</span>
                <span className="text-xs text-zinc-500">{definition.description}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {isFull ? (
        <p className="text-xs text-zinc-500">
          Alcanzaste el máximo de {MAX_FIELDS_PER_FORM} campos.
        </p>
      ) : null}
    </section>
  );
}
