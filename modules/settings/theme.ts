export const THEME_OPTIONS = ["light", "dark", "system"] as const;

export type ThemePreference = (typeof THEME_OPTIONS)[number];

export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system";

export const THEME_STORAGE_KEY = "formly-theme";

export function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_OPTIONS.includes(value as ThemePreference);
}

export const themeInitScript = `(function(){try{var stored=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;var isDark=stored==="dark"||(stored!=="light"&&prefersDark);document.documentElement.classList.toggle("dark",isDark);}catch(error){}})();`;
