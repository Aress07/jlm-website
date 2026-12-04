import "server-only";
import { getMessages } from "next-intl/server";
import type { Labels } from "@/lib/i18n/labels";
import type messages from "@/messages/fr.json";

/** The current locale's labels for one form's section of the catalogue. */
export async function getFormLabels<N extends keyof typeof messages>(
  namespace: N,
): Promise<Labels<N>> {
  const all = await getMessages();
  return all[namespace] as Labels<N>;
}
