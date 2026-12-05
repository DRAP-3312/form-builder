import { getCurrentUser } from "@/modules/auth/session";
import { exportFormCsv } from "@/modules/analytics/service";

export async function GET(_request: Request, context: RouteContext<"/api/forms/[id]/export">) {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("No autorizado", { status: 401 });
  }

  const { id } = await context.params;
  const csv = await exportFormCsv(user.id, id);
  if (!csv) {
    return new Response("Formulario no encontrado", { status: 404 });
  }

  return new Response(csv.content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csv.filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
