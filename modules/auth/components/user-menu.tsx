import { requireUser } from "../session";
import { LogoutButton } from "./logout-button";

export async function UserMenu() {
  const user = await requireUser();

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-zinc-600 dark:text-zinc-400">{user.name}</span>
      <LogoutButton />
    </div>
  );
}
