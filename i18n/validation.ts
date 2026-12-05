import type messages from "../messages/es.json";

export type ValidationKey = keyof (typeof messages)["validation"];

type ValidationParams = Record<string, string | number>;

export type ValidationTranslator = {
  (key: string, values?: ValidationParams): string;
  has(key: string): boolean;
};

export function validationMessage(key: ValidationKey, params?: ValidationParams) {
  if (!params) {
    return key;
  }
  const query = new URLSearchParams(
    Object.entries(params).map(([name, value]) => [name, String(value)]),
  );
  return `${key}?${query.toString()}`;
}

export function translateValidation(translator: ValidationTranslator, message: string) {
  const [key, query] = message.split("?");
  if (!translator.has(key)) {
    return message;
  }
  return translator(key, query ? Object.fromEntries(new URLSearchParams(query)) : undefined);
}
