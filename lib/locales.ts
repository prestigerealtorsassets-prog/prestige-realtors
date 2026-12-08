export const LOCALES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "pt", label: "Português" },
  { code: "ru", label: "Русский" },
  { code: "ar", label: "العربية" },
  { code: "de", label: "Deutsch" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];

export function isLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale.code === value);
}
