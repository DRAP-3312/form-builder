import type { ReactNode } from "react";
import { SettingsMenu } from "@/modules/settings/components/settings-menu";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex flex-1 items-center justify-center px-4 pb-12 pt-20">
      <div className="absolute right-4 top-4">
        <SettingsMenu />
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
