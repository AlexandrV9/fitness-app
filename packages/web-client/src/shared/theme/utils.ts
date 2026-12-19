import { THEME_STORAGE_KEY } from "../constants";
import { THEMES } from "./constants";

import type { ResolvedTheme, Theme } from "./types";

export const getSystemTheme = (): ResolvedTheme => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const getStoredThemePreference = (): Theme | null => {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return isValidTheme(saved) ? saved : null;
};

export const resolveTheme = (preference: Theme): ResolvedTheme => {
  return preference === THEMES.system ? getSystemTheme() : preference;
};

export const applyResolvedTheme = (resolved: ResolvedTheme) => {
  document.documentElement.setAttribute("data-theme", resolved);
};

export const getInitialThemePreference = (): Theme => {
  return getStoredThemePreference() ?? THEMES.system;
};

export const isValidTheme = (value: string | null): value is Theme => {
  return value !== null && Object.hasOwn(THEMES, value);
};
