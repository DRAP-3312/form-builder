import "server-only";
import { getTranslations } from "next-intl/server";
import { translateValidation, type ValidationTranslator } from "./validation";

export async function getValidationTranslator() {
  const translator = (await getTranslations("validation")) as unknown as ValidationTranslator;
  return (message: string) => translateValidation(translator, message);
}
