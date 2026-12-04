import type { StatItem } from "@/lib/validation/schemas";
import { AdminForm, type AdminFormState } from "@/components/admin/AdminForm";
import { LocalizedField } from "@/components/admin/LocalizedField";
import { TextField } from "@/components/admin/TextField";
import { CUMULATIVE_SUFFIX } from "@/lib/admin/stat-key";

export function StatForm({
  action,
  stat,
  submitLabel,
}: {
  action: (
    prevState: AdminFormState,
    formData: FormData,
  ) => Promise<AdminFormState>;
  stat?: StatItem;
  submitLabel: string;
}) {
  const isCumulative = stat?.key.endsWith(CUMULATIVE_SUFFIX) ?? false;
  return (
    <AdminForm
      action={action}
      submitLabel={submitLabel}
      draftKey={`stat:${stat?.key ?? "new"}`}
    >
      <TextField
        name="key"
        label="Identifiant"
        required
        disabled={Boolean(stat)}
        defaultValue={
          stat ? stat.key.replace(CUMULATIVE_SUFFIX, "") : undefined
        }
        ltr
        hint="Ex : beneficiaires. Ne peut plus être modifié après la création."
      />

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="cumulative"
          defaultChecked={isCumulative}
          disabled={Boolean(stat)}
        />
        Chiffre cumulé depuis 2014 (sinon : chiffre de l&apos;année)
      </label>

      <TextField
        name="value"
        label="Valeur"
        type="number"
        required
        defaultValue={stat?.value}
        ltr
      />
      <LocalizedField
        name="label"
        label="Libellé (ex : bénéficiaires)"
        defaultValue={stat?.label}
      />
      <LocalizedField
        name="unit"
        label="Unité (optionnel, ex : MAD, km)"
        defaultValue={stat?.unit}
        optional
      />
      <TextField
        name="source"
        label="Source"
        required
        defaultValue={stat?.source}
        hint="D'où vient le chiffre, ex : Rapport annuel JLM 2026. Affiché sur la page Impact."
      />
      <TextField
        name="asOf"
        label="Date ou année du chiffre"
        required
        defaultValue={stat?.asOf}
        hint="Ex : 2026"
      />
    </AdminForm>
  );
}
