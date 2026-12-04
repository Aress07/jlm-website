import type { z } from "zod";

/** French names for the admin form fields a validation error can point at. */
const FIELD_LABELS: Record<string, string> = {
  slug: "Slug",
  title: "Titre",
  name: "Nom",
  tagline: "Accroche",
  summary: "Résumé",
  story: "Présentation détaillée",
  description: "Description",
  excerpt: "Extrait",
  body: "Contenu",
  logo: "Logo",
  url: "URL",
  goalMAD: "Objectif (MAD)",
  startsAt: "Date de début",
  endsAt: "Date de fin",
  publishAt: "Date de publication",
  order: "Ordre d'affichage",
  stats: "Statistiques",
  leads: "Responsables",
  breakdown: "Répartition du budget",
  label: "libellé",
  value: "valeur",
  unit: "unité",
  role: "rôle",
  amountMAD: "montant (MAD)",
};

function describePath(path: readonly PropertyKey[]): string {
  const parts: string[] = [];
  for (const segment of path) {
    if (typeof segment === "number") {
      parts.push(`ligne ${segment + 1}`);
    } else if (segment === "fr" || segment === "ar" || segment === "en") {
      parts.push(segment.toUpperCase());
    } else {
      parts.push(FIELD_LABELS[String(segment)] ?? String(segment));
    }
  }
  return parts.join(", ");
}

/**
 * First validation issue as a sentence an admin can act on, e.g.
 * "Statistiques, ligne 2, valeur : nombre attendu." instead of zod's raw
 * English message with no field name.
 */
export function adminFormError(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Saisie invalide.";
  const where = describePath(issue.path);
  let what: string;
  switch (issue.code) {
    case "too_small":
      what = "champ obligatoire ou trop petit";
      break;
    case "invalid_type":
      what =
        issue.expected === "number" ? "nombre attendu" : "valeur manquante";
      break;
    case "invalid_value":
      what = "choix invalide";
      break;
    case "invalid_format":
      what = "format invalide";
      break;
    default:
      what = issue.message;
  }
  return where ? `${where} : ${what}.` : `${what}.`;
}
