import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getButtonClassName } from "@/components/ui/button";
import { requireUser } from "@/modules/auth/session";
import { countFields } from "@/modules/fields/service";
import { getForm } from "../service";
import { DeleteFormButton } from "./delete-form-button";
import { FormDetailsForm } from "./form-details-form";
import { FormLimitForm } from "./form-limit-form";
import { FormStatusActions } from "./form-status-actions";
import { FormThemeForm } from "./form-theme-form";
import { StatusBadge } from "./status-badge";

export async function FormSettings({ formId }: { formId: string }) {
  const user = await requireUser();
  const form = await getForm(user.id, formId);
  if (!form) {
    notFound();
  }
  const fieldCount = await countFields(user.id, formId);
  const t = await getTranslations("forms.settings");

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{form.title}</h1>
          <StatusBadge status={form.status} />
        </div>
        {form.status === "PUBLISHED" ? (
          <Link
            href={`/f/${form.slug}`}
            className="text-sm font-medium text-foreground underline"
          >
            /f/{form.slug}
          </Link>
        ) : null}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">{t("fields.title")}</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {t("fields.count", { count: fieldCount })}
        </p>
        <div>
          <Link
            href={`/dashboard/forms/${form.id}/builder`}
            className={getButtonClassName("primary")}
          >
            {t("fields.openBuilder")}
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3">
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

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">{t("statusTitle")}</h2>
        <FormStatusActions formId={form.id} status={form.status} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">{t("limit.title")}</h2>
        <FormLimitForm formId={form.id} initialValue={form.limitOneResponse} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">{t("appearanceTitle")}</h2>
        <FormThemeForm formId={form.id} initialTheme={form.theme} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">{t("generalTitle")}</h2>
        <FormDetailsForm
          formId={form.id}
          defaultValues={{ title: form.title, description: form.description ?? "" }}
        />
      </section>

      <section className="flex flex-col gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <h2 className="text-lg font-medium">{t("dangerTitle")}</h2>
        <DeleteFormButton formId={form.id} />
      </section>
    </div>
  );
}
