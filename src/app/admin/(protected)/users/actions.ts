"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminAuth } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/security/require-role";
import { userRoleSchema } from "@/lib/validation/schemas";
import { isEmailConfigured, sendEmail } from "@/lib/email/send";
import type { AdminFormState } from "@/components/admin/AdminForm";
import { formString } from "@/lib/admin/form-data";

const SELF_ERROR =
  "Vous ne pouvez pas modifier votre propre compte. Demandez à un autre administrateur.";

/** "none" removes admin access but keeps the account. */
const roleChoiceSchema = z.union([userRoleSchema, z.literal("none")]);

async function requireOtherUser(uid: string) {
  const session = await requireAdmin();
  if (uid === session.uid) throw new Error(SELF_ERROR);
  return session;
}

/**
 * Password-setup link for a user. Firebase's reset link doubles as the
 * "choose your password" link for a new account. Emailed when SMTP is
 * configured; always shown to the admin so it can be sent another way.
 */
async function setupLink(email: string, subject: string): Promise<string> {
  const link = await getAdminAuth().generatePasswordResetLink(email);
  if (isEmailConfigured()) {
    await sendEmail({
      to: email,
      subject,
      html: `<p>Bonjour,</p><p>Pour choisir votre mot de passe de l'administration du site JLM, ouvrez ce lien :</p><p><a href="${link}">${link}</a></p><p>Le lien expire après un certain temps. Si c'est le cas, demandez-en un nouveau à un administrateur.</p>`,
    });
  }
  return link;
}

export async function createUser(
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const email = formString(data, "email").toLowerCase();
  const role = userRoleSchema.safeParse(formString(data, "role"));
  if (!z.string().email().safeParse(email).success) {
    return { error: "Email : adresse invalide." };
  }
  if (!role.success) return { error: "Rôle : choix invalide." };

  const auth = getAdminAuth();
  try {
    const user = await auth.createUser({ email });
    await auth.setCustomUserClaims(user.uid, { role: role.data });
  } catch (error) {
    if ((error as { code?: string }).code === "auth/email-already-exists") {
      return { error: "Un compte existe déjà avec cet email." };
    }
    throw error;
  }

  const link = await setupLink(email, "Votre accès à l'administration JLM");
  revalidatePath("/admin/users");
  return {
    success: true,
    notice: isEmailConfigured()
      ? `Compte créé. Un email a été envoyé à ${email} pour choisir son mot de passe. Vous pouvez aussi lui transmettre ce lien :`
      : `Compte créé. Transmettez ce lien à ${email} pour qu'il ou elle choisisse son mot de passe (aucun email n'est configuré) :`,
    link,
  };
}

export async function setUserRole(
  uid: string,
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  try {
    await requireOtherUser(uid);
  } catch (error) {
    return { error: (error as Error).message };
  }
  const choice = roleChoiceSchema.safeParse(formString(data, "role"));
  if (!choice.success) return { error: "Rôle : choix invalide." };

  const auth = getAdminAuth();
  await auth.setCustomUserClaims(
    uid,
    choice.data === "none" ? { role: null } : { role: choice.data },
  );
  // Ends the person's current sessions: the session cookie is verified
  // with checkRevoked, so the new role applies at their next sign-in.
  await auth.revokeRefreshTokens(uid);
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${uid}`);
  return {
    success: true,
    notice:
      "Rôle mis à jour. La personne est déconnectée et doit se reconnecter.",
  };
}

export async function setUserDisabled(uid: string, disabled: boolean) {
  await requireOtherUser(uid);
  const auth = getAdminAuth();
  await auth.updateUser(uid, { disabled });
  if (disabled) await auth.revokeRefreshTokens(uid);
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${uid}`);
}

export async function sendPasswordLink(uid: string): Promise<AdminFormState> {
  await requireAdmin();
  const user = await getAdminAuth().getUser(uid);
  if (!user.email) return { error: "Ce compte n'a pas d'adresse email." };
  const link = await setupLink(
    user.email,
    "Réinitialisation de votre mot de passe JLM",
  );
  return {
    success: true,
    notice: isEmailConfigured()
      ? `Email envoyé à ${user.email}. Lien de secours :`
      : `Transmettez ce lien à ${user.email} (aucun email n'est configuré) :`,
    link,
  };
}

export async function deleteUser(uid: string) {
  await requireOtherUser(uid);
  await getAdminAuth().deleteUser(uid);
  revalidatePath("/admin/users");
  redirect("/admin/users");
}
