import { Suspense } from "react";
import { RegisterForm } from "@/modules/auth/components/register-form";
import { RedirectIfAuthenticated } from "@/modules/auth/components/redirect-if-authenticated";

export default function RegisterPage() {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Crear cuenta</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Empieza a crear formularios con Formly.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
