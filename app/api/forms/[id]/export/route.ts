import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/session";
import { exportFormCsv } from "@/modules/analytics/service";

export async function GET(_request: Request, context: RouteContext<"/api/forms/[id]/export">) {
  const user = await getCurrentUser();
  if (!user) {
    const t = await getTranslations("common");
    return new Response(t("unauthorized"), { status: 401 });
  }

  const { id } = await context.params;
  const csv = await exportFormCsv(user.id, id);
  if (!csv) {
    const t = await getTranslations("forms.errors");
    return new Response(t("notFound"), { status: 404 });
  }

  return new Response(csv.content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csv.filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
