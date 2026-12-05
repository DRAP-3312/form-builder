import { Suspense } from "react";
import { LoginForm } from "@/modules/auth/components/login-form";
import { RedirectIfAuthenticated } from "@/modules/auth/components/redirect-if-authenticated";

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Iniciar sesión</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Accede a tus formularios en Formly.
        </p>
      </div>
      <LoginForm />
    </div>
  );
}
