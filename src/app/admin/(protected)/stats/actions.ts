"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireEditorOrAdmin } from "@/lib/security/require-role";
import { statItemSchema } from "@/lib/validation/schemas";
import { adminFormError } from "@/lib/admin/form-errors";
import { CUMULATIVE_SUFFIX } from "@/lib/admin/stat-key";
import type { AdminFormState } from "@/components/admin/AdminForm";
import {
  formBoolean,
  formLocalized,
  formOptionalLocalized,
  formString,
  idError,
} from "@/lib/admin/form-data";

function readStatFields(data: FormData) {
  const raw = formString(data, "value").replace(",", ".");
  return {
    label: formLocalized(data, "label"),
    value: raw === "" ? Number.NaN : Number(raw),
    unit: formOptionalLocalized(data, "unit"),
    source: formString(data, "source"),
    asOf: formString(data, "asOf"),
  };
}

/** Impact figures appear on Home, Impact and the ID card. */
function revalidateStats() {
  revalidatePath("/admin/stats");
  revalidatePath("/[locale]", "layout");
}

export async function createStat(
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireEditorOrAdmin();
  const base = formString(data, "key");
  const invalid = idError(base);
  if (invalid) return { error: invalid };
  const key = formBoolean(data, "cumulative")
    ? `${base}${CUMULATIVE_SUFFIX}`
    : base;

  const db = getAdminDb();
  const existing = await db.collection("stats").doc(key).get();
  if (existing.exists) {
    return { error: `Un chiffre avec l'identifiant « ${key} » existe déjà.` };
  }

  const parsed = statItemSchema.safeParse({
    ...readStatFields(data),
    key,
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await db.collection("stats").doc(key).set(parsed.data);
  revalidateStats();
  redirect("/admin/stats");
}

export async function updateStat(
  key: string,
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireEditorOrAdmin();
  const db = getAdminDb();
  const existing = await db.collection("stats").doc(key).get();
  if (!existing.exists) return { error: "Chiffre introuvable." };

  const parsed = statItemSchema.safeParse({
    ...readStatFields(data),
    key,
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await db.collection("stats").doc(key).set(parsed.data);
  revalidateStats();
  redirect("/admin/stats");
}

export async function deleteStat(key: string) {
  await requireEditorOrAdmin();
  await getAdminDb().collection("stats").doc(key).delete();
  revalidateStats();
}
