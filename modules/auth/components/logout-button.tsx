import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { logoutAction } from "../actions";

export function LogoutButton() {
  const t = useTranslations("auth");

  return (
    <form action={logoutAction}>
      <Button type="submit" variant="ghost">
        {t("logout")}
      </Button>
    </form>
  );
}
