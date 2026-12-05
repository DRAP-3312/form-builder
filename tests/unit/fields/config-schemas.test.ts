import { describe, expect, it } from "vitest";
import { fieldConfigSchemas } from "@/modules/fields/config-schemas";
import {
  fieldTypeDefinitions,
  getDefaultFieldConfig,
  parseFieldConfig,
} from "@/modules/fields/registry";
import { fieldInputSchema } from "@/modules/fields/schemas";
import { FIELD_TYPES } from "@/modules/fields/types";

describe("field registry", () => {
  it("defines every field type", () => {
    for (const type of FIELD_TYPES) {
      expect(fieldTypeDefinitions[type]).toBeDefined();
    }
  });

  it("provides a default config that satisfies its own schema", () => {
    for (const type of FIELD_TYPES) {
      const result = fieldConfigSchemas[type].safeParse(getDefaultFieldConfig(type));
      expect(result.success).toBe(true);
    }
  });

  it("returns an independent copy of the default config", () => {
    const first = getDefaultFieldConfig("SINGLE_CHOICE");
    first.options.push("Otra");
    expect(getDefaultFieldConfig("SINGLE_CHOICE").options).toHaveLength(2);
  });

  it("flags the types that use options", () => {
    const withOptions = FIELD_TYPES.filter((type) => fieldTypeDefinitions[type].hasOptions);
    expect(withOptions).toEqual(["SINGLE_CHOICE", "MULTIPLE_CHOICE", "DROPDOWN"]);
  });

  it("falls back to the default config when the stored one is invalid", () => {
    expect(parseFieldConfig("SINGLE_CHOICE", { options: [] })).toEqual(
      getDefaultFieldConfig("SINGLE_CHOICE"),
    );
    expect(parseFieldConfig("SINGLE_CHOICE", null)).toEqual(
      getDefaultFieldConfig("SINGLE_CHOICE"),
    );
  });

  it("keeps a valid stored config", () => {
    const config = { options: ["A", "B", "C"] };
    expect(parseFieldConfig("DROPDOWN", config)).toEqual(config);
  });
});

describe("choice config", () => {
  const schema = fieldConfigSchemas.SINGLE_CHOICE;

  it("requires at least one option", () => {
    expect(schema.safeParse({ options: [] }).success).toBe(false);
  });

  it("rejects blank options", () => {
    expect(schema.safeParse({ options: ["A", "  "] }).success).toBe(false);
  });

  it("rejects repeated options ignoring case", () => {
    expect(schema.safeParse({ options: ["Sí", "sí"] }).success).toBe(false);
  });

  it("limits the number of options", () => {
    const options = Array.from({ length: 21 }, (_, index) => `Opción ${index}`);
    expect(schema.safeParse({ options }).success).toBe(false);
  });
});

describe("number config", () => {
  const schema = fieldConfigSchemas.NUMBER;

  it("accepts an empty config", () => {
    expect(schema.safeParse({}).success).toBe(true);
  });

  it("rejects a min greater than the max", () => {
    expect(schema.safeParse({ min: 10, max: 1 }).success).toBe(false);
  });

  it("accepts equal min and max", () => {
    expect(schema.safeParse({ min: 5, max: 5 }).success).toBe(true);
  });
});

describe("field input", () => {
  it("validates the config against the field type", () => {
    const valid = fieldInputSchema.safeParse({
      type: "SINGLE_CHOICE",
      label: "Color",
      description: "",
      required: true,
      config: { options: ["Rojo", "Azul"] },
    });
    expect(valid.success).toBe(true);

    const invalid = fieldInputSchema.safeParse({
      type: "SINGLE_CHOICE",
      label: "Color",
      description: "",
      required: true,
      config: {},
    });
    expect(invalid.success).toBe(false);
  });

  it("requires a label", () => {
    const result = fieldInputSchema.safeParse({
      type: "SHORT_TEXT",
      label: "   ",
      description: "",
      required: false,
      config: {},
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown type", () => {
    const result = fieldInputSchema.safeParse({
      type: "FILE_UPLOAD",
      label: "Archivo",
      description: "",
      required: false,
      config: {},
    });
    expect(result.success).toBe(false);
  });
});
