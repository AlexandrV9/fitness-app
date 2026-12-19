import type { THEMES } from "./constants";

export type Theme = (typeof THEMES)[keyof typeof THEMES];
export type ResolvedTheme = Exclude<Theme, typeof THEMES.system>;
