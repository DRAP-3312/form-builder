import { Suspense, type ReactNode } from "react";
import { UserMenu } from "@/modules/auth/components/user-menu";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
        <span className="text-lg font-semibold tracking-tight">Formly</span>
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
