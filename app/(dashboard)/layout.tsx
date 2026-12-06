import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AdminLink } from "@/modules/admin/components/admin-link";
import { LogoutButton } from "@/modules/auth/components/logout-button";
import { UserGreeting } from "@/modules/auth/components/user-greeting";
import { SettingsMenu } from "@/modules/settings/components/settings-menu";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const common = useTranslations("common");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 sm:gap-4 sm:px-6 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/dashboard"
            className="text-lg font-semibold tracking-tight"
          >
            {common("appName")}
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-zinc-300 sm:block dark:bg-zinc-700"
          />
          <div className="hidden min-w-0 sm:block">
            <Suspense fallback={null}>
              <UserGreeting />
            </Suspense>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-4">
          <Suspense fallback={null}>
            <AdminLink />
          </Suspense>
          <SettingsMenu />
          <LogoutButton />
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
