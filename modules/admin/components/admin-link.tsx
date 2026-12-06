import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/session";

export async function AdminLink() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) {
    return null;
  }
  const t = await getTranslations("admin");

  return (
    <Link
      href="/dashboard/admin"
      className="text-sm font-medium text-zinc-600 hover:underline dark:text-zinc-400"
    >
      {t("link")}
    </Link>
  );
}
