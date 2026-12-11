import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FormStepActions, FormSteps } from "@/components/form-steps";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { countFields } from "@/modules/fields/service";
import { getForm } from "../service";
import { DeleteFormButton } from "./delete-form-button";
import { FormLimitForm } from "./form-limit-form";
import { FormPublicLink } from "./form-public-link";
import { FormStatusActions } from "./form-status-actions";
import { FormThemeForm } from "./form-theme-form";
import { StatusBadge } from "./status-badge";

const cardClassName =
  "flex flex-col gap-3 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800";

export async function FormSettings({ formId }: { formId: string }) {
  const user = await requireUser();
  const form = await getForm(user.id, formId);
  if (!form) {
    notFound();
  }
  const fieldCount = await countFields(user.id, formId);
  const t = await getTranslations("forms.settings");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <FormSteps current="settings" formId={form.id} />
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 break-words text-2xl font-semibold tracking-tight">
            {form.title}
          </h1>
          <StatusBadge status={form.status} />
        </div>
        {form.status === "PUBLISHED" ? (
          <FormPublicLink slug={form.slug} />
        ) : null}
      </div>

      <div className="step-enter flex flex-col gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className={cardClassName}>
            <h2 className="text-lg font-medium">{t("statusTitle")}</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("fields.count", { count: fieldCount })}
            </p>
            <FormStatusActions
              formId={form.id}
              status={form.status}
              canPublish={fieldCount > 0}
            />
          </section>

          <section className={cardClassName}>
            <h2 className="text-lg font-medium">{t("responses.title")}</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("responses.count", { count: form.responseCount })}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/dashboard/forms/${form.id}/responses`}
                className={getButtonClassName("ghost")}
              >
                {t("responses.view")}
              </Link>
              <Link
                href={`/dashboard/forms/${form.id}/stats`}
                className={getButtonClassName("ghost")}
              >
                {t("responses.stats")}
              </Link>
            </div>
          </section>

          <section className={cardClassName}>
            <h2 className="text-lg font-medium">{t("limit.title")}</h2>
            <FormLimitForm
              formId={form.id}
              initialValue={form.limitOneResponse}
            />
          </section>

          <section className={cardClassName}>
            <h2 className="text-lg font-medium">{t("appearanceTitle")}</h2>
            <FormThemeForm formId={form.id} initialTheme={form.theme} />
          </section>

          <section
            className={`${cardClassName} border-red-300 lg:col-span-2 dark:border-red-900`}
          >
            <h2 className="text-lg font-medium">{t("dangerTitle")}</h2>
            <DeleteFormButton formId={form.id} />
          </section>
        </div>
        <FormStepActions current="settings" formId={form.id} />
      </div>
    </div>
  );
}
