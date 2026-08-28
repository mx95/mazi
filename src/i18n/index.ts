import { en, type TranslationKeys } from "./en";

const translations: Record<string, TranslationKeys> = { en };

export function t(
  key: string,
  locale = "en"
): string {
  const parts = key.split(".");
  let value: unknown = translations[locale] ?? en;
  for (const part of parts) {
    if (value && typeof value === "object" && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof value === "string" ? value : key;
}

export { en };
