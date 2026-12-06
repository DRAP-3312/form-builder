import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AdminLink } from "@/modules/admin/components/admin-link";
import { UserMenu } from "@/modules/auth/components/user-menu";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const common = useTranslations("common");
  const settings = useTranslations("settings");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight">
          {common("appName")}
        </Link>
        <div className="flex items-center gap-4">
          <Suspense fallback={null}>
            <AdminLink />
          </Suspense>
          <Link
            href="/dashboard/settings"
            className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
          >
            {settings("link")}
          </Link>
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
