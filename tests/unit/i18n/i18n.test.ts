import { describe, expect, it } from "vitest";
import { pickLocaleFromAcceptLanguage } from "@/i18n/config";
import { translateValidation, validationMessage } from "@/i18n/validation";
import en from "@/messages/en.json";
import es from "@/messages/es.json";

function collectKeys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("messages", () => {
  it("has the same keys in every language", () => {
    expect(collectKeys(en).sort()).toEqual(collectKeys(es).sort());
  });

  it("has no empty message", () => {
    const empty = (messages: unknown) =>
      JSON.stringify(messages).includes('""');
    expect(empty(es)).toBe(false);
    expect(empty(en)).toBe(false);
  });
});

describe("pickLocaleFromAcceptLanguage", () => {
  it("uses the first supported language", () => {
    expect(pickLocaleFromAcceptLanguage("en-US,en;q=0.9,es;q=0.8")).toBe("en");
    expect(pickLocaleFromAcceptLanguage("fr-FR,es-MX;q=0.8")).toBe("es");
  });

  it("falls back to the default language", () => {
    expect(pickLocaleFromAcceptLanguage(null)).toBe("es");
    expect(pickLocaleFromAcceptLanguage("")).toBe("es");
    expect(pickLocaleFromAcceptLanguage("fr-FR,de;q=0.8")).toBe("es");
  });
});

describe("validation messages", () => {
  const translator = Object.assign(
    (key: string, values?: Record<string, string | number>) =>
      `${key}:${JSON.stringify(values ?? {})}`,
    { has: (key: string) => key === "maxLength" || key === "required" },
  );

  it("encodes parameters in the message", () => {
    expect(validationMessage("required")).toBe("required");
    expect(validationMessage("maxLength", { max: 80 })).toBe("maxLength?max=80");
  });

  it("translates a key with parameters", () => {
    expect(translateValidation(translator, "maxLength?max=80")).toBe(
      'maxLength:{"max":"80"}',
    );
    expect(translateValidation(translator, "required")).toBe("required:{}");
  });

  it("keeps messages that are not keys", () => {
    expect(translateValidation(translator, "Texto libre del servidor")).toBe(
      "Texto libre del servidor",
    );
  });
});
