import { describe, expect, it } from "vitest";
import { FORM_ERROR_KEY, validateSubmission } from "@/modules/fields/answer-schema";
import { makeField } from "./helpers";

const REQUIRED_MESSAGE = "Este campo es obligatorio";

describe("text fields", () => {
  it("rejects an empty required value", () => {
    const field = makeField("SHORT_TEXT", {}, { required: true });
    const result = validateSubmission([field], { "field-1": "   " });
    expect(result).toEqual({ success: false, errors: { "field-1": REQUIRED_MESSAGE } });
  });

  it("rejects a missing required value", () => {
    const field = makeField("SHORT_TEXT", {}, { required: true });
    const result = validateSubmission([field], {});
    expect(result).toEqual({ success: false, errors: { "field-1": REQUIRED_MESSAGE } });
  });

  it("omits an empty optional value", () => {
    const field = makeField("SHORT_TEXT", {});
    expect(validateSubmission([field], { "field-1": "" })).toEqual({
      success: true,
      values: {},
    });
  });

  it("trims the submitted value", () => {
    const field = makeField("SHORT_TEXT", {});
    expect(validateSubmission([field], { "field-1": "  Ana  " })).toEqual({
      success: true,
      values: { "field-1": "Ana" },
    });
  });

  it("enforces the configured max length", () => {
    const field = makeField("SHORT_TEXT", { maxLength: 3 });
    const result = validateSubmission([field], { "field-1": "abcd" });
    expect(result).toEqual({ success: false, errors: { "field-1": "Máximo 3 caracteres" } });
  });

  it("enforces the default max length of short text", () => {
    const field = makeField("SHORT_TEXT", {});
    const result = validateSubmission([field], { "field-1": "a".repeat(256) });
    expect(result.success).toBe(false);
  });

  it("accepts long text above the short text limit", () => {
    const field = makeField("LONG_TEXT", {});
    const result = validateSubmission([field], { "field-1": "a".repeat(1000) });
    expect(result.success).toBe(true);
  });
});

describe("email field", () => {
  it("accepts a valid email", () => {
    const field = makeField("EMAIL", {});
    expect(validateSubmission([field], { "field-1": "ana@example.com" })).toEqual({
      success: true,
      values: { "field-1": "ana@example.com" },
    });
  });

  it("rejects an invalid email", () => {
    const field = makeField("EMAIL", {});
    const result = validateSubmission([field], { "field-1": "not-an-email" });
    expect(result).toEqual({
      success: false,
      errors: { "field-1": "Ingresa un correo válido" },
    });
  });
});

describe("number field", () => {
  it("converts numeric strings to numbers", () => {
    const field = makeField("NUMBER", {});
    expect(validateSubmission([field], { "field-1": "12.5" })).toEqual({
      success: true,
      values: { "field-1": 12.5 },
    });
  });

  it("accepts zero", () => {
    const field = makeField("NUMBER", {}, { required: true });
    expect(validateSubmission([field], { "field-1": 0 })).toEqual({
      success: true,
      values: { "field-1": 0 },
    });
  });

  it("rejects non numeric text", () => {
    const field = makeField("NUMBER", {});
    const result = validateSubmission([field], { "field-1": "abc" });
    expect(result).toEqual({
      success: false,
      errors: { "field-1": "Ingresa un número válido" },
    });
  });

  it("treats NaN as missing", () => {
    const field = makeField("NUMBER", {}, { required: true });
    const result = validateSubmission([field], { "field-1": Number.NaN });
    expect(result).toEqual({ success: false, errors: { "field-1": REQUIRED_MESSAGE } });
  });

  it("enforces min and max", () => {
    const field = makeField("NUMBER", { min: 1, max: 10 });
    expect(validateSubmission([field], { "field-1": 0 }).success).toBe(false);
    expect(validateSubmission([field], { "field-1": 11 }).success).toBe(false);
    expect(validateSubmission([field], { "field-1": 5 }).success).toBe(true);
  });

  it("enforces integers when configured", () => {
    const field = makeField("NUMBER", { integer: true });
    expect(validateSubmission([field], { "field-1": 1.5 }).success).toBe(false);
    expect(validateSubmission([field], { "field-1": 2 }).success).toBe(true);
  });
});

describe("choice fields", () => {
  const options = ["Rojo", "Verde", "Azul"];

  it("accepts a configured option on single choice", () => {
    const field = makeField("SINGLE_CHOICE", { options });
    expect(validateSubmission([field], { "field-1": "Verde" })).toEqual({
      success: true,
      values: { "field-1": "Verde" },
    });
  });

  it("rejects an unknown option on single choice", () => {
    const field = makeField("SINGLE_CHOICE", { options });
    const result = validateSubmission([field], { "field-1": "Negro" });
    expect(result).toEqual({
      success: false,
      errors: { "field-1": "Selecciona una opción válida" },
    });
  });

  it("validates dropdown the same way as single choice", () => {
    const field = makeField("DROPDOWN", { options });
    expect(validateSubmission([field], { "field-1": "Azul" }).success).toBe(true);
    expect(validateSubmission([field], { "field-1": "Negro" }).success).toBe(false);
  });

  it("accepts several configured options on multiple choice", () => {
    const field = makeField("MULTIPLE_CHOICE", { options });
    expect(validateSubmission([field], { "field-1": ["Rojo", "Azul"] })).toEqual({
      success: true,
      values: { "field-1": ["Rojo", "Azul"] },
    });
  });

  it("rejects an empty selection when required", () => {
    const field = makeField("MULTIPLE_CHOICE", { options }, { required: true });
    const result = validateSubmission([field], { "field-1": [] });
    expect(result).toEqual({ success: false, errors: { "field-1": REQUIRED_MESSAGE } });
  });

  it("omits an empty selection when optional", () => {
    const field = makeField("MULTIPLE_CHOICE", { options });
    expect(validateSubmission([field], { "field-1": [] })).toEqual({
      success: true,
      values: {},
    });
  });

  it("rejects unknown or repeated options on multiple choice", () => {
    const field = makeField("MULTIPLE_CHOICE", { options });
    expect(validateSubmission([field], { "field-1": ["Rojo", "Negro"] }).success).toBe(false);
    expect(validateSubmission([field], { "field-1": ["Rojo", "Rojo"] }).success).toBe(false);
  });
});

describe("date field", () => {
  it("accepts an ISO date", () => {
    const field = makeField("DATE", {});
    expect(validateSubmission([field], { "field-1": "2026-12-05" })).toEqual({
      success: true,
      values: { "field-1": "2026-12-05" },
    });
  });

  it("rejects an impossible date", () => {
    const field = makeField("DATE", {});
    const result = validateSubmission([field], { "field-1": "2026-13-40" });
    expect(result).toEqual({
      success: false,
      errors: { "field-1": "Ingresa una fecha válida" },
    });
  });
});

describe("submission shape", () => {
  it("ignores values for unknown fields", () => {
    const field = makeField("SHORT_TEXT", {});
    expect(validateSubmission([field], { "field-1": "Ana", extra: "x" })).toEqual({
      success: true,
      values: { "field-1": "Ana" },
    });
  });

  it("reports errors for several fields at once", () => {
    const first = makeField("SHORT_TEXT", {}, { id: "a", required: true });
    const second = makeField("EMAIL", {}, { id: "b", required: true });
    const result = validateSubmission([first, second], {});
    expect(result).toEqual({
      success: false,
      errors: { a: REQUIRED_MESSAGE, b: REQUIRED_MESSAGE },
    });
  });

  it("reports a form level error when the input is not an object", () => {
    const field = makeField("SHORT_TEXT", {});
    const result = validateSubmission([field], "invalid");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.errors)).toEqual([FORM_ERROR_KEY]);
    }
  });
});
