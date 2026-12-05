"use client";

import type { ReactNode } from "react";
import { useValidationTranslator } from "@/i18n/use-validation-translator";

type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
};

export function Field({ label, htmlFor, error, children }: FieldProps) {
  const translate = useValidationTranslator();
  const errorText = translate(error);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {errorText ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {errorText}
        </p>
      ) : null}
    </div>
  );
}
