import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { getButtonClassName } from "@/components/ui/button";
import type { AdminUserPageDTO } from "../types";
import { UserRowActions } from "./user-row-actions";

type UserTableProps = {
  page: AdminUserPageDTO;
  currentUserId: string;
};

function pageHref(query: string, page: number) {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const search = params.toString();
  return search ? `/dashboard/admin?${search}` : "/dashboard/admin";
}

export async function UserTable({ page, currentUserId }: UserTableProps) {
  const t = await getTranslations("admin.users");
  const format = await getFormatter();

  return (
    <section aria-labelledby="users-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="users-title" className="text-lg font-medium">
            {t("title")}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t("count", { count: page.total })}
          </p>
        </div>
        <form action="/dashboard/admin" method="get" className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
            {t("searchLabel")}
            <input
              type="search"
              name="q"
              defaultValue={page.query}
              maxLength={100}
              className="h-10 w-60 rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-foreground dark:border-zinc-700"
            />
          </label>
          <button type="submit" className={getButtonClassName("primary")}>
            {t("searchButton")}
          </button>
          {page.query ? (
            <Link href="/dashboard/admin" className={getButtonClassName("ghost")}>
              {t("clear")}
            </Link>
          ) : null}
        </form>
      </div>

      {page.users.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          {t("empty")}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="block w-full text-left text-sm md:table md:min-w-[56rem]">
            <thead className="max-md:sr-only border-b border-zinc-200 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.user")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.status")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.registered")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.lastActive")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.forms")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.responses")}</th>
                <th scope="col" className="px-4 py-2 font-medium">{t("columns.actions")}</th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-zinc-200 md:table-row-group dark:divide-zinc-800">
              {page.users.map((user) => (
                <tr key={user.id} className="flex flex-col gap-2 p-4 align-top md:table-row md:p-0">
                  <td className="px-0 py-0 md:table-cell md:px-4 md:py-3">
                    <div className="flex flex-col">
                      <span className="font-medium">{user.name}</span>
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">{user.email}</span>
                      {user.isBanned && user.banReason ? (
                        <span className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {t("reason", { reason: user.banReason })}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-0 py-0 md:table-cell md:px-4 md:py-3">
                    <span className="flex flex-wrap gap-1">
                      {user.isAdmin ? (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                          {t("status.admin")}
                        </span>
                      ) : null}
                      <span
                        className={
                          user.isBanned
                            ? "rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800 dark:bg-red-950 dark:text-red-200"
                            : "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-950 dark:text-green-200"
                        }
                      >
                        {user.isBanned ? t("status.blocked") : t("status.active")}
                      </span>
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-zinc-600 md:table-cell dark:text-zinc-400">
                    {format.dateTime(new Date(user.createdAt), { dateStyle: "medium" })}
                  </td>
                  <td className="hidden px-4 py-3 text-zinc-600 md:table-cell dark:text-zinc-400">
                    {user.lastActiveAt
                      ? format.dateTime(new Date(user.lastActiveAt), {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : t("never")}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    {t("formsValue", { published: user.publishedCount, total: user.formCount })}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">{user.submissionCount}</td>
                  <td className="px-0 py-0 md:table-cell md:px-4 md:py-3">
                    {user.isAdmin || user.id === currentUserId ? (
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">
                        {t("protected")}
                      </span>
                    ) : (
                      <UserRowActions userId={user.id} isBanned={user.isBanned} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {page.totalPages > 1 ? (
        <nav aria-label={t("title")} className="flex items-center justify-between gap-3 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">
            {t("page", { page: page.page, totalPages: page.totalPages })}
          </span>
          <span className="flex gap-2">
            {page.page > 1 ? (
              <Link href={pageHref(page.query, page.page - 1)} className={getButtonClassName("ghost")}>
                {t("previous")}
              </Link>
            ) : null}
            {page.page < page.totalPages ? (
              <Link href={pageHref(page.query, page.page + 1)} className={getButtonClassName("ghost")}>
                {t("next")}
              </Link>
            ) : null}
          </span>
        </nav>
      ) : null}
    </section>
  );
}
