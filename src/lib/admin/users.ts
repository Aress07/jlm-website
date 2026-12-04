import "server-only";
import type { UserRecord } from "firebase-admin/auth";

export type AdminUserRow = {
  uid: string;
  email: string;
  role: "admin" | "editor" | null;
  disabled: boolean;
  lastSignIn: string | null;
};

export const ROLE_LABELS = {
  admin: "Administrateur",
  editor: "Éditeur",
} as const;

export function toAdminUserRow(user: UserRecord): AdminUserRow {
  const role = user.customClaims?.role;
  return {
    uid: user.uid,
    email: user.email ?? "(sans email)",
    role: role === "admin" || role === "editor" ? role : null,
    disabled: user.disabled,
    lastSignIn: user.metadata.lastSignInTime ?? null,
  };
}
