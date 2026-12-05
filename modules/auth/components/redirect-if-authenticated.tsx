import { redirect } from "next/navigation";
import { getCurrentUser } from "../session";

export async function RedirectIfAuthenticated() {
  if (await getCurrentUser()) {
    redirect("/dashboard");
  }
  return null;
}
