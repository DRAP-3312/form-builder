"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createFormAction, updateFormAction } from "../actions";
import { formDetailsSchema } from "../schemas";
import type { FormDetailsInput } from "../types";

type FormDetailsFormProps = {
  formId?: string;
  defaultValues?: FormDetailsInput;
};

const emptyValues: FormDetailsInput = { title: "", description: "" };

export function FormDetailsForm({
  formId,
  defaultValues = emptyValues,
}: FormDetailsFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormDetailsInput>({
    resolver: zodResolver(formDetailsSchema),
    defaultValues,
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    setSaved(false);
    startTransition(async () => {
      const result = formId
        ? await updateFormAction(formId, values)
        : await createFormAction(values);
      if (result?.message) {
        setServerError(result.message);
        return;
      }
      if (formId) {
        setSaved(true);
      }
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field label="Título" htmlFor="title" error={errors.title?.message}>
        <Input
          id="title"
          type="text"
          placeholder="Registro de clientes"
          {...register("title")}
        />
      </Field>
      <Field
        label="Descripción (opcional)"
        htmlFor="description"
        error={errors.description?.message}
      >
        <Textarea
          id="description"
          placeholder="Explica para qué sirve este formulario"
          {...register("description")}
        />
      </Field>
      {serverError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {serverError}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          Cambios guardados
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : formId ? "Guardar cambios" : "Crear formulario"}
        </Button>
      </div>
    </form>
  );
}
