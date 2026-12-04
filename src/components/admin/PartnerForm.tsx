import type { Partner } from "@/lib/validation/schemas";
import { AdminForm, type AdminFormState } from "@/components/admin/AdminForm";
import { TextField } from "@/components/admin/TextField";

export function PartnerForm({
  action,
  partner,
  submitLabel,
}: {
  action: (
    prevState: AdminFormState,
    formData: FormData,
  ) => Promise<AdminFormState>;
  partner?: Partner;
  submitLabel: string;
}) {
  return (
    <AdminForm
      action={action}
      submitLabel={submitLabel}
      draftKey={`partner:${partner?.id ?? "new"}`}
    >
      <TextField
        name="id"
        label="Identifiant"
        required
        disabled={Boolean(partner)}
        defaultValue={partner?.id}
        ltr
        hint="Ex : fondation-xyz. Ne peut plus être modifié après la création."
      />
      <TextField
        name="name"
        label="Nom du partenaire"
        required
        defaultValue={partner?.name}
      />
      <TextField
        name="logo"
        label="Logo (lien https:// direct vers l'image)"
        required
        defaultValue={partner?.logo}
        ltr
        hint="Utiliser le logo officiel, avec l'accord du partenaire."
      />
      <TextField
        name="url"
        label="Site web (optionnel)"
        type="url"
        defaultValue={partner?.url}
        ltr
      />
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="tier">
          Catégorie
        </label>
        <select
          id="tier"
          name="tier"
          defaultValue={partner?.tier ?? "sponsor"}
          className="w-full rounded-md border border-black/10 p-3"
        >
          <option value="institutional">Institutionnel</option>
          <option value="sponsor">Sponsor</option>
          <option value="supplier">Fournisseur</option>
        </select>
      </div>
      <TextField
        name="since"
        label="Partenaire depuis (année, optionnel)"
        type="number"
        defaultValue={partner?.since}
        ltr
      />
      <TextField
        name="order"
        label="Ordre d'affichage"
        type="number"
        required
        defaultValue={partner?.order ?? 0}
        ltr
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="published"
          defaultChecked={partner?.published}
        />
        Publié
      </label>
    </AdminForm>
  );
}
