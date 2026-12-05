import { describe, expect, it } from "vitest";
import { appendRandomSuffix, slugify } from "@/modules/forms/slug";

describe("slugify", () => {
  it("lowercases and joins words with hyphens", () => {
    expect(slugify("Registro de Clientes")).toBe("registro-de-clientes");
  });

  it("removes accents", () => {
    expect(slugify("Inscripción año próximo")).toBe("inscripcion-ano-proximo");
  });

  it("collapses symbols and repeated separators", () => {
    expect(slugify("  ¡Hola!!   Mundo  --  2026 ")).toBe("hola-mundo-2026");
  });

  it("falls back when nothing usable remains", () => {
    expect(slugify("¿¿¿???")).toBe("formulario");
    expect(slugify("")).toBe("formulario");
  });

  it("limits the length without leaving a trailing hyphen", () => {
    const slug = slugify(`${"a".repeat(59)} bbbbbbbb`);
    expect(slug.length).toBeLessThanOrEqual(60);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("appendRandomSuffix", () => {
  it("adds a six character hexadecimal suffix", () => {
    expect(appendRandomSuffix("registro")).toMatch(/^registro-[0-9a-f]{6}$/);
  });

  it("produces different suffixes", () => {
    const suffixes = new Set(Array.from({ length: 20 }, () => appendRandomSuffix("a")));
    expect(suffixes.size).toBeGreaterThan(1);
  });
});
