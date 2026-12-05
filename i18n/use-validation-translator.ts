"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { translateValidation, type ValidationTranslator } from "./validation";

export function useValidationTranslator() {
  const translator = useTranslations("validation") as unknown as ValidationTranslator;

  return useCallback(
    (message?: string) => (message ? translateValidation(translator, message) : undefined),
    [translator],
  );
}
