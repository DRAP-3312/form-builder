import type { FormStatus } from "./types";

export const formStatusLabels: Record<FormStatus, string> = {
  DRAFT: "Borrador",
  PUBLISHED: "Publicado",
  CLOSED: "Cerrado",
};

type StatusTransition = {
  to: FormStatus;
  label: string;
};

export const formStatusTransitions: Record<FormStatus, StatusTransition[]> = {
  DRAFT: [{ to: "PUBLISHED", label: "Publicar" }],
  PUBLISHED: [{ to: "CLOSED", label: "Cerrar respuestas" }],
  CLOSED: [{ to: "PUBLISHED", label: "Reabrir" }],
};

export function canTransition(from: FormStatus, to: FormStatus) {
  return formStatusTransitions[from].some((transition) => transition.to === to);
}
