"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/security/require-role";
import { partnerSchema } from "@/lib/validation/schemas";
import { adminFormError } from "@/lib/admin/form-errors";
import type { AdminFormState } from "@/components/admin/AdminForm";
import {
  formBoolean,
  formNumber,
  formOptionalNumber,
  formOptionalString,
  formString,
  idError,
} from "@/lib/admin/form-data";

function readFields(data: FormData) {
  return {
    name: formString(data, "name"),
    logo: formString(data, "logo"),
    url: formOptionalString(data, "url"),
    tier: formString(data, "tier"),
    since: formOptionalNumber(data, "since"),
    order: formNumber(data, "order"),
    published: formBoolean(data, "published"),
  };
}

function revalidatePartners() {
  revalidatePath("/admin/partners");
  revalidatePath("/[locale]/partners", "page");
  // Home shows the partners strip.
  revalidatePath("/[locale]", "page");
}

export async function createPartner(
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireAdmin();
  const id = formString(data, "id");
  const invalid = idError(id);
  if (invalid) return { error: invalid };

  const db = getAdminDb();
  if ((await db.collection("partners").doc(id).get()).exists) {
    return { error: `Un partenaire avec l'identifiant « ${id} » existe déjà.` };
  }

  const parsed = partnerSchema.safeParse({
    ...readFields(data),
    id,
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await db.collection("partners").doc(id).set(parsed.data);
  revalidatePartners();
  redirect("/admin/partners");
}

export async function updatePartner(
  id: string,
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireAdmin();
  const db = getAdminDb();
  if (!(await db.collection("partners").doc(id).get()).exists) {
    return { error: "Partenaire introuvable." };
  }

  const parsed = partnerSchema.safeParse({
    ...readFields(data),
    id,
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await db.collection("partners").doc(id).set(parsed.data);
  revalidatePartners();
  redirect("/admin/partners");
}

export async function setPartnerPublished(id: string, published: boolean) {
  const session = await requireAdmin();
  await getAdminDb()
    .collection("partners")
    .doc(id)
    .update({ published, updatedBy: session.uid, updatedAt: new Date() });
  revalidatePartners();
}

export async function deletePartner(id: string) {
  await requireAdmin();
  await getAdminDb().collection("partners").doc(id).delete();
  revalidatePartners();
}
