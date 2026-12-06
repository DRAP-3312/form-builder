"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { deleteFormAction } from "../actions";

export function DeleteFormButton({ formId }: { formId: string }) {
  const t = useTranslations("forms.delete");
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
        {t("button")}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {t("warning")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" disabled={isPending} onClick={confirmDelete}>
          {isPending ? t("pending") : t("confirm")}
        </Button>
        <Button variant="ghost" disabled={isPending} onClick={() => setConfirming(false)}>
          {t("cancel")}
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
