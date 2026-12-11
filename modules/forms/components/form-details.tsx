import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FormStepActions, FormSteps } from "@/components/form-steps";
import { requireUser } from "@/modules/auth/session";
import { getForm } from "../service";
import { FormDetailsForm } from "./form-details-form";

export async function FormDetails({ formId }: { formId: string }) {
  const user = await requireUser();
  const form = await getForm(user.id, formId);
  if (!form) {
    notFound();
  }
  const t = await getTranslations("forms.settings");

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
        >
          {t("back")}
        </Link>
        <FormSteps current="details" formId={form.id} />
        <h1 className="text-2xl font-semibold tracking-tight">{form.title}</h1>
      </div>
      <div className="step-enter flex flex-col gap-8">
        <FormDetailsForm
          formId={form.id}
          defaultValues={{ title: form.title, description: form.description ?? "" }}
        />
        <FormStepActions current="details" formId={form.id} />
      </div>
    </div>
  );
}
