"use client";

import { useEffect } from "react";
import { subscribeToThemePreference } from "../theme-store";

export function ThemeSync() {
  useEffect(() => subscribeToThemePreference(() => undefined), []);

  return null;
}
