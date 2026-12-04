import "server-only";

/** Shared helpers for parsing admin CRUD <form action={serverAction}> submissions. */

export function formString(data: FormData, name: string): string {
  return (data.get(name) ?? "").toString().trim();
}

export function formOptionalString(
  data: FormData,
  name: string,
): string | undefined {
  const value = formString(data, name);
  return value === "" ? undefined : value;
}

export function formLocalized(data: FormData, name: string) {
  return {
    fr: formString(data, `${name}.fr`),
    ar: formOptionalString(data, `${name}.ar`),
    en: formOptionalString(data, `${name}.en`),
  };
}

export function formNumber(data: FormData, name: string): number {
  return Number(formString(data, name));
}

export function formOptionalNumber(
  data: FormData,
  name: string,
): number | undefined {
  const value = formString(data, name);
  return value === "" ? undefined : Number(value);
}

export function formBoolean(data: FormData, name: string): boolean {
  return data.get(name) === "on";
}

/** Comma-separated input, e.g. "a, b, c" -> ["a", "b", "c"]. */
export function formStringArray(data: FormData, name: string): string[] {
  return formString(data, name)
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

/** A group of checkboxes sharing one `name`. */
export function formCheckboxArray(data: FormData, name: string): string[] {
  return data.getAll(name).map(String);
}

export function formDate(data: FormData, name: string): Date {
  return new Date(formString(data, name));
}

export function formOptionalDate(
  data: FormData,
  name: string,
): Date | undefined {
  const value = formString(data, name);
  return value === "" ? undefined : new Date(value);
}

/** A localized field that may be left entirely blank (e.g. a stat's unit). */
export function formOptionalLocalized(data: FormData, name: string) {
  const value = formLocalized(data, name);
  return value.fr === "" && !value.ar && !value.en ? undefined : value;
}

/**
 * Row indices of a RepeaterField (inputs named `${name}.${index}.${field}`),
 * in on-screen order. Rows removed in the browser simply leave no inputs.
 */
export function formRowIndices(data: FormData, name: string): number[] {
  const prefix = `${name}.`;
  const indices = new Set<number>();
  for (const key of data.keys()) {
    if (!key.startsWith(prefix)) continue;
    const index = key.slice(prefix.length).split(".")[0];
    if (/^\d+$/.test(index)) indices.add(Number(index));
  }
  return [...indices].sort((a, b) => a - b);
}

/**
 * Document ids typed by an admin (slugs, keys) end up in URLs and Firestore
 * paths: lowercase letters, digits and dashes only.
 */
export function idError(id: string, label = "Identifiant"): string | null {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)
    ? null
    : `${label} : lettres minuscules sans accents, chiffres et tirets uniquement (ex : caravane-hiver-2026).`;
}
