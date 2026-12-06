import { getTranslations } from "next-intl/server";
import { requireUser } from "@/modules/auth/session";
import { getFormUsage } from "../service";

function formatCount(current: number, max: number | null) {
  return max === null ? String(current) : `${current}/${max}`;
}

export async function FormUsage() {
  const user = await requireUser();
  const usage = await getFormUsage(user.id, user.isAdmin);
  const t = await getTranslations("forms.usage");
  const publishedFull =
    usage.maxPublishedForms !== null && usage.publishedForms >= usage.maxPublishedForms;
  const totalFull = usage.maxForms !== null && usage.totalForms >= usage.maxForms;

  return (
    <div className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
      <p>
        <span className={publishedFull ? "font-medium text-red-600 dark:text-red-400" : undefined}>
          {t("published", { value: formatCount(usage.publishedForms, usage.maxPublishedForms) })}
        </span>
        {" · "}
        <span className={totalFull ? "font-medium text-red-600 dark:text-red-400" : undefined}>
          {t("total", { value: formatCount(usage.totalForms, usage.maxForms) })}
        </span>
      </p>
      {publishedFull ? <p>{t("publishedFullHint")}</p> : null}
    </div>
  );
}
