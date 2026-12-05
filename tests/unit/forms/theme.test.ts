import { describe, expect, it } from "vitest";
import { formThemeSchema } from "@/modules/forms/schemas";
import {
  DEFAULT_PRIMARY_COLOR,
  getReadableTextColor,
  getThemeStyle,
  parseFormTheme,
} from "@/modules/forms/theme";

describe("formThemeSchema", () => {
  it("accepts a six digit hex color and lowercases it", () => {
    expect(formThemeSchema.parse({ primaryColor: "#15803D" })).toEqual({
      primaryColor: "#15803d",
    });
  });

  it.each(["red", "#fff", "#12345", "#gggggg", "15803d", "", "url(javascript:alert(1))"])(
    "rejects %j",
    (color) => {
      expect(formThemeSchema.safeParse({ primaryColor: color }).success).toBe(false);
    },
  );
});

describe("parseFormTheme", () => {
  it("falls back to the default color for an empty theme", () => {
    expect(parseFormTheme({})).toEqual({ primaryColor: DEFAULT_PRIMARY_COLOR });
  });

  it("falls back to the default color for invalid data", () => {
    expect(parseFormTheme(null)).toEqual({ primaryColor: DEFAULT_PRIMARY_COLOR });
    expect(parseFormTheme({ primaryColor: "javascript" })).toEqual({
      primaryColor: DEFAULT_PRIMARY_COLOR,
    });
  });

  it("keeps a valid stored color", () => {
    expect(parseFormTheme({ primaryColor: "#dc2626" })).toEqual({ primaryColor: "#dc2626" });
  });
});

describe("getReadableTextColor", () => {
  it("uses light text on dark colors", () => {
    expect(getReadableTextColor("#15803d")).toBe("#ffffff");
    expect(getReadableTextColor("#3f3f46")).toBe("#ffffff");
    expect(getReadableTextColor("#000000")).toBe("#ffffff");
  });

  it("uses dark text on light colors", () => {
    expect(getReadableTextColor("#ffffff")).toBe("#111827");
    expect(getReadableTextColor("#fde047")).toBe("#111827");
  });
});

describe("getThemeStyle", () => {
  it("exposes the primary color and its contrast as CSS variables", () => {
    expect(getThemeStyle({ primaryColor: "#15803d" })).toEqual({
      "--form-primary": "#15803d",
      "--form-primary-contrast": "#ffffff",
    });
  });
});
