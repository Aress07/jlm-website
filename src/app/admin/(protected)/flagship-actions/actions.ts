"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireEditorOrAdmin } from "@/lib/security/require-role";
import { flagshipActionSchema } from "@/lib/validation/schemas";
import { adminFormError } from "@/lib/admin/form-errors";
import type { AdminFormState } from "@/components/admin/AdminForm";
import {
  formLocalized,
  formNumber,
  formOptionalNumber,
  formString,
  idError,
} from "@/lib/admin/form-data";

const COLLECTION = "flagshipActions";

function readFields(data: FormData) {
  return {
    title: formLocalized(data, "title"),
    year: formNumber(data, "year"),
    summary: formLocalized(data, "summary"),
    investedMAD: formOptionalNumber(data, "investedMAD"),
    people: formOptionalNumber(data, "people"),
  };
}

/** Flagship actions appear on Home and Impact. */
function revalidateFlagship() {
  revalidatePath("/admin/flagship-actions");
  revalidatePath("/[locale]", "layout");
}

export async function createFlagshipAction(
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireEditorOrAdmin();
  const slug = formString(data, "slug");
  const invalid = idError(slug, "Slug");
  if (invalid) return { error: invalid };

  const db = getAdminDb();
  if ((await db.collection(COLLECTION).doc(slug).get()).exists) {
    return { error: `Une action avec le slug « ${slug} » existe déjà.` };
  }

  const parsed = flagshipActionSchema.safeParse({
    ...readFields(data),
    slug,
    photos: [],
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await db.collection(COLLECTION).doc(slug).set(parsed.data);
  revalidateFlagship();
  redirect("/admin/flagship-actions");
}

export async function updateFlagshipAction(
  slug: string,
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireEditorOrAdmin();
  const db = getAdminDb();
  const existing = await db.collection(COLLECTION).doc(slug).get();
  if (!existing.exists) return { error: "Action introuvable." };

  const parsed = flagshipActionSchema.safeParse({
    ...readFields(data),
    slug,
    // Not edited in the form (not shown on the site yet): keep what is there.
    photos: existing.data()?.photos ?? [],
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await db.collection(COLLECTION).doc(slug).set(parsed.data);
  revalidateFlagship();
  redirect("/admin/flagship-actions");
}

export async function deleteFlagshipAction(slug: string) {
  await requireEditorOrAdmin();
  await getAdminDb().collection(COLLECTION).doc(slug).delete();
  revalidateFlagship();
}
