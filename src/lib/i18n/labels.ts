import type messages from "@/messages/fr.json";

/** Message catalogue shape (fr is the reference; all locales share keys). */
type Messages = typeof messages;

/** One section of the catalogue, as plain strings, e.g. Labels<"contact">. */
export type Labels<N extends keyof Messages> = {
  [K in keyof Messages[N]]: string;
};

/**
 * `t("emailLabel")` for client forms that receive their labels from the
 * server as a prop. Replaces next-intl's useTranslations in the browser,
 * whose message formatter (~12 KB gz) kept the form pages over the 150 KB
 * JS budget (master plan 7.11). The form labels have no placeholders.
 */
export function labelLookup<L extends Record<string, string>>(labels: L) {
  return (key: keyof L & string): string => labels[key] ?? key;
}
