"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_OPTIONS } from "@/modules/fields/config-schemas";

type OptionsEditorProps = {
  options: string[];
  onChange: (options: string[]) => void;
};

function nextOptionLabel(options: string[]) {
  let index = options.length + 1;
  while (options.includes(`Opción ${index}`)) {
    index += 1;
  }
  return `Opción ${index}`;
}

export function OptionsEditor({ options, onChange }: OptionsEditorProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">Opciones</span>
      <ul className="flex flex-col gap-2">
        {options.map((option, index) => (
          <li key={index} className="flex items-center gap-2">
            <Input
              aria-label={`Opción ${index + 1}`}
              value={option}
              onChange={(event) =>
                onChange(
                  options.map((item, itemIndex) =>
                    itemIndex === index ? event.target.value : item,
                  ),
                )
              }
            />
            <Button
              variant="ghost"
              aria-label={`Quitar opción ${index + 1}`}
              disabled={options.length <= 1}
              className="px-3"
              onClick={() => onChange(options.filter((_, itemIndex) => itemIndex !== index))}
            >
              ✕
            </Button>
          </li>
        ))}
      </ul>
      <div>
        <Button
          variant="ghost"
          disabled={options.length >= MAX_OPTIONS}
          onClick={() => onChange([...options, nextOptionLabel(options)])}
        >
          Agregar opción
        </Button>
      </div>
    </div>
  );
}
