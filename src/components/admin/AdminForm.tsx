"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";

export type AdminFormState = {
  error?: string;
  success?: boolean;
  /** A sentence to show after a successful action. */
  notice?: string;
  /** A link the admin must copy and send (e.g. a password-setup link). */
  link?: string;
} | null;

/**
 * Wraps a create/edit Server Action with `useActionState` so a validation
 * error (bad JSON in a nested-array field, a rejected slug, etc.) renders
 * inline instead of Next's generic error page.
 */
export function AdminForm({
  action,
  children,
  submitLabel,
}: {
  action: (
    prevState: AdminFormState,
    formData: FormData,
  ) => Promise<AdminFormState>;
  children: React.ReactNode;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {children}
      {state?.error && (
        <p role="alert" className="text-danger text-sm">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p role="status" className="text-success text-sm">
          {state.notice ?? "Enregistré."}
        </p>
      )}
      {state?.link && (
        <div>
          <label
            htmlFor="admin-form-link"
            className="mb-1 block text-sm font-medium"
          >
            Lien à transmettre
          </label>
          <input
            id="admin-form-link"
            readOnly
            value={state.link}
            dir="ltr"
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-md border border-black/10 p-2 font-mono text-xs"
          />
        </div>
      )}
      <Button type="submit" loading={pending} disabled={pending}>
        {submitLabel}
      </Button>
    </form>
  );
}
