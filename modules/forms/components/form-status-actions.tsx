"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { changeFormStatusAction } from "../actions";
import { formStatusTransitions } from "../status";
import type { FormStatus } from "../types";

type FormStatusActionsProps = {
  formId: string;
  status: FormStatus;
};

export function FormStatusActions({ formId, status }: FormStatusActionsProps) {
  const t = useTranslations("forms.actions");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const changeStatus = (to: FormStatus) => {
    setServerError(null);
    startTransition(async () => {
      const result = await changeFormStatusAction(formId, to);
      if (result?.message) {
        setServerError(result.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {formStatusTransitions[status].map((transition) => (
          <Button
            key={transition.to}
            variant={transition.to === "PUBLISHED" ? "primary" : "ghost"}
            disabled={isPending}
            onClick={() => changeStatus(transition.to)}
          >
            {t(transition.action)}
          </Button>
        ))}
      </div>
      {serverError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
    </div>
  );
}
