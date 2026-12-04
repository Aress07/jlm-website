import type { FlagshipAction } from "@/lib/validation/schemas";
import { AdminForm, type AdminFormState } from "@/components/admin/AdminForm";
import { LocalizedField } from "@/components/admin/LocalizedField";
import { TextField } from "@/components/admin/TextField";

export function FlagshipActionForm({
  action,
  flagshipAction,
  submitLabel,
}: {
  action: (
    prevState: AdminFormState,
    formData: FormData,
  ) => Promise<AdminFormState>;
  flagshipAction?: FlagshipAction;
  submitLabel: string;
}) {
  return (
    <AdminForm
      action={action}
      submitLabel={submitLabel}
      draftKey={`flagship:${flagshipAction?.slug ?? "new"}`}
    >
      <TextField
        name="slug"
        label="Slug"
        required
        disabled={Boolean(flagshipAction)}
        defaultValue={flagshipAction?.slug}
        ltr
        hint="Ex : caravane-hiver-2026. Ne peut plus être modifié après la création."
      />
      <LocalizedField
        name="title"
        label="Titre"
        defaultValue={flagshipAction?.title}
      />
      <TextField
        name="year"
        label="Année"
        type="number"
        required
        defaultValue={flagshipAction?.year}
        ltr
      />
      <LocalizedField
        name="summary"
        label="Résumé"
        defaultValue={flagshipAction?.summary}
        multiline
      />
      <TextField
        name="investedMAD"
        label="Montant investi en MAD (optionnel)"
        type="number"
        defaultValue={flagshipAction?.investedMAD}
        ltr
      />
      <TextField
        name="people"
        label="Nombre de personnes touchées (optionnel)"
        type="number"
        defaultValue={flagshipAction?.people}
        ltr
      />
    </AdminForm>
  );
}
