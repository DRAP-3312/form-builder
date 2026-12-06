"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blockUserAction, deleteUserAction, unblockUserAction } from "../actions";
import { MAX_BAN_REASON_LENGTH } from "../schemas";

type UserRowActionsProps = {
  userId: string;
  isBanned: boolean;
};

type Mode = "idle" | "blocking" | "deleting";

export function UserRowActions({ userId, isBanned }: UserRowActionsProps) {
  const t = useTranslations("admin.actions");
  const [mode, setMode] = useState<Mode>("idle");
  const [reason, setReason] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const run = (action: () => Promise<{ message?: string }>) => {
    setServerError(null);
    startTransition(async () => {
      const result = await action();
      if (result.message) {
        setServerError(result.message);
        return;
      }
      setMode("idle");
      setReason("");
    });
  };

  const cancel = () => {
    setMode("idle");
    setReason("");
    setServerError(null);
  };

  return (
    <div className="flex flex-col items-start gap-2">
      {mode === "idle" ? (
        <div className="flex flex-wrap gap-2">
          {isBanned ? (
            <Button variant="ghost" disabled={isPending} onClick={() => run(() => unblockUserAction(userId))}>
              {isPending ? t("pending") : t("unblock")}
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => setMode("blocking")}>
              {t("block")}
            </Button>
          )}
          <Button variant="ghost" onClick={() => setMode("deleting")}>
            {t("delete")}
          </Button>
        </div>
      ) : null}

      {mode === "blocking" ? (
        <div className="flex w-full max-w-64 flex-col gap-2">
          <label className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
            {t("reasonLabel")}
            <Input
              value={reason}
              maxLength={MAX_BAN_REASON_LENGTH}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t("blockWarning")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="danger"
              disabled={isPending}
              onClick={() => run(() => blockUserAction(userId, { reason }))}
            >
              {isPending ? t("pending") : t("confirmBlock")}
            </Button>
            <Button variant="ghost" disabled={isPending} onClick={cancel}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : null}

      {mode === "deleting" ? (
        <div className="flex w-full max-w-64 flex-col gap-2">
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t("deleteWarning")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="danger"
              disabled={isPending}
              onClick={() => run(() => deleteUserAction(userId))}
            >
              {isPending ? t("pending") : t("confirmDelete")}
            </Button>
            <Button variant="ghost" disabled={isPending} onClick={cancel}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : null}

      {serverError ? (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
    </div>
  );
}
