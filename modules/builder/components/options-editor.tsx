"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_OPTIONS } from "@/modules/fields/config-schemas";

type OptionsEditorProps = {
  options: string[];
  onChange: (options: string[]) => void;
};

function nextOptionLabel(options: string[], label: (number: number) => string) {
  let number = options.length + 1;
  while (options.includes(label(number))) {
    number += 1;
  }
  return label(number);
}

export function OptionsEditor({ options, onChange }: OptionsEditorProps) {
  const t = useTranslations("builder.options");
  const fields = useTranslations("fields");
  const defaultLabel = (number: number) => fields("defaultOption", { number });

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{t("title")}</span>
      <ul className="flex flex-col gap-2">
        {options.map((option, index) => (
          <li key={index} className="flex items-center gap-2">
            <Input
              name={`option-${index + 1}`}
              aria-label={t("option", { number: index + 1 })}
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
              aria-label={t("remove", { number: index + 1 })}
              disabled={options.length <= 1}
              className="px-3"
              onClick={() =>
                onChange(options.filter((_, itemIndex) => itemIndex !== index))
              }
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
          onClick={() =>
            onChange([...options, nextOptionLabel(options, defaultLabel)])
          }
        >
          {t("add")}
        </Button>
      </div>
    </div>
  );
}
