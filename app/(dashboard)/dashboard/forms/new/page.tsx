import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageContainer } from "@/components/ui/page-container";
import { FormDetailsForm } from "@/modules/forms/components/form-details-form";

export default function NewFormPage() {
  const t = useTranslations("forms.new");

  return (
    <PageContainer>
      <div className="flex max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Link
            href="/dashboard"
            className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
          >
            {t("back")}
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        </div>
        <FormDetailsForm />
      </div>
    </PageContainer>
  );
}
