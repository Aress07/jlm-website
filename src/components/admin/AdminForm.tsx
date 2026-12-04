"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";

export type AdminFormState = {
  error?: string;
  success?: boolean;
  /** A sentence to show after a successful action. */
  notice?: string;
  /** A link the admin must copy and send (e.g. a password-setup link). */
  link?: string;
} | null;

type Draft = { savedAt: number; entries: [string, string][] };

const DRAFT_PREFIX = "jlm-admin-draft:";
const SAVE_DELAY_MS = 800;

function readDraft(key: string): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_PREFIX + key);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function writeDraft(key: string, form: HTMLFormElement) {
  try {
    const entries: [string, string][] = [];
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string") entries.push([name, value]);
    }
    const draft: Draft = { savedAt: Date.now(), entries };
    window.localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(draft));
  } catch {
    // Storage full or blocked (private window): autosave is a convenience.
  }
}

function clearDraft(key: string) {
  try {
    window.localStorage.removeItem(DRAFT_PREFIX + key);
  } catch {
    // ignore
  }
}

/** Puts a saved draft back into the form's (uncontrolled) fields. */
function applyDraft(form: HTMLFormElement, draft: Draft) {
  const values = new Map<string, string[]>();
  for (const [name, value] of draft.entries) {
    values.set(name, [...(values.get(name) ?? []), value]);
  }
  for (const element of Array.from(form.elements)) {
    if (
      !(
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement ||
        element instanceof HTMLSelectElement
      ) ||
      !element.name ||
      element.disabled ||
      (element instanceof HTMLInputElement && element.type === "hidden")
    ) {
      continue;
    }
    const saved = values.get(element.name);
    if (element instanceof HTMLInputElement && element.type === "checkbox") {
      element.checked = saved?.includes(element.value) ?? false;
    } else if (saved) {
      element.value = saved[0];
    }
  }
}

/**
 * Wraps a create/edit Server Action with `useActionState`, so a validation
 * error renders inline instead of Next's error page.
 *
 * Submits through `startTransition` rather than `<form action>`: with the
 * `action` prop React 19 resets every uncontrolled field once the action
 * settles, so a single validation error wiped everything the admin typed.
 *
 * With `draftKey`, the form is also saved as a local draft in this browser
 * while the admin types (not to the database: on a published post that
 * would push half-finished edits live), and offered back on the next visit.
 */
export function AdminForm({
  action,
  children,
  submitLabel,
  draftKey,
}: {
  action: (
    prevState: AdminFormState,
    formData: FormData,
  ) => Promise<AdminFormState>;
  children: React.ReactNode;
  submitLabel: string;
  /** Enables local autosave, e.g. "post:new" or "post:my-slug". */
  draftKey?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);

  // Offer a draft left from an earlier visit.
  useEffect(() => {
    if (!draftKey) return;
    const draft = readDraft(draftKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
    if (draft) setPendingDraft(draft);
  }, [draftKey]);

  // A rejected save keeps the draft, so closing the tab loses nothing.
  useEffect(() => {
    if (draftKey && state?.error && formRef.current) {
      writeDraft(draftKey, formRef.current);
    }
  }, [draftKey, state]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function scheduleDraftSave() {
    if (!draftKey || pendingDraft) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!formRef.current) return;
      writeDraft(draftKey, formRef.current);
      setDraftSavedAt(Date.now());
    }, SAVE_DELAY_MS);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (draftKey) {
      if (timer.current) clearTimeout(timer.current);
      // Cleared optimistically: a successful save redirects away; an error
      // writes the draft back (effect above).
      clearDraft(draftKey);
      setDraftSavedAt(null);
    }
    startTransition(() => formAction(formData));
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={scheduleDraftSave}
      onChange={scheduleDraftSave}
      className="flex flex-col gap-4"
    >
      {pendingDraft && draftKey && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-xl border border-black/10 bg-black/[0.03] p-3 text-sm"
        >
          <p>
            Un brouillon non enregistré du{" "}
            {new Date(pendingDraft.savedAt).toLocaleString("fr-FR")} existe pour
            ce formulaire.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (formRef.current) applyDraft(formRef.current, pendingDraft);
                setPendingDraft(null);
              }}
            >
              Restaurer le brouillon
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                clearDraft(draftKey);
                setPendingDraft(null);
              }}
            >
              Ignorer
            </Button>
          </div>
        </div>
      )}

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
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={pending} disabled={pending}>
          {submitLabel}
        </Button>
        {draftKey && draftSavedAt && !pending && (
          <span className="text-muted text-xs" aria-live="polite">
            Brouillon enregistré sur cet appareil à{" "}
            {new Date(draftSavedAt).toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        )}
      </div>
    </form>
  );
}
