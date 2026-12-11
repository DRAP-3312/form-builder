import { useTranslations } from "next-intl";

export function AboutProject() {
  const t = useTranslations("landing.about");

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-12 sm:px-6">
      <h2 className="text-2xl font-semibold tracking-tight">{t("title")}</h2>
      <div className="flex max-w-3xl flex-col gap-3 text-zinc-700 dark:text-zinc-300">
        <p>{t("origin")}</p>
        <p>{t("inspiration")}</p>
        <p>{t("practice")}</p>
        <p>{t("evolving")}</p>
      </div>
      <p
        role="note"
        className="max-w-3xl rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm"
      >
        {t("warning")}
      </p>
    </section>
  );
}
