import type { FormStatus } from "./types";

export type StatusAction = "publish" | "close" | "reopen";

type StatusTransition = {
  to: FormStatus;
  action: StatusAction;
};

export const formStatusTransitions: Record<FormStatus, StatusTransition[]> = {
  DRAFT: [{ to: "PUBLISHED", action: "publish" }],
  PUBLISHED: [{ to: "CLOSED", action: "close" }],
  CLOSED: [{ to: "PUBLISHED", action: "reopen" }],
};

export function canTransition(from: FormStatus, to: FormStatus) {
  return formStatusTransitions[from].some((transition) => transition.to === to);
}
