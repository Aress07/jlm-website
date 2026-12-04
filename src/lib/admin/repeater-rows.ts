import "server-only";
import {
  formBoolean,
  formLocalized,
  formOptionalLocalized,
  formOptionalString,
  formRowIndices,
  formString,
} from "@/lib/admin/form-data";

/**
 * Readers for the admin RepeaterField rows. A row the admin left completely
 * empty is dropped; a half-filled row is kept so zod reports what is missing.
 * Amounts left blank become NaN, which the schemas reject with a message.
 */

function formRowNumber(data: FormData, name: string): number {
  const raw = formString(data, name).replace(",", ".");
  return raw === "" ? Number.NaN : Number(raw);
}

/** Project figures. `key` is internal (React key); new rows get one. */
export function readProjectStats(data: FormData) {
  const used = new Set<string>();
  return formRowIndices(data, "stats")
    .map((i) => {
      const p = `stats.${i}`;
      return {
        key: formString(data, `${p}.key`),
        value: formRowNumber(data, `${p}.value`),
        unit: formOptionalLocalized(data, `${p}.unit`),
        label: formLocalized(data, `${p}.label`),
      };
    })
    .filter(
      (row) => !(Number.isNaN(row.value) && row.label.fr === "" && !row.unit),
    )
    .map((row, n) => {
      let key = row.key || `stat-${n + 1}`;
      while (used.has(key)) key = `${key}-${n + 1}`;
      used.add(key);
      return { ...row, key };
    });
}

/** Project leads. Undefined when there are none (the schema field is optional). */
export function readProjectLeads(data: FormData) {
  const leads = formRowIndices(data, "leads")
    .map((i) => {
      const p = `leads.${i}`;
      return {
        name: formString(data, `${p}.name`),
        role: formLocalized(data, `${p}.role`),
        photo: formOptionalString(data, `${p}.photo`),
        consent: formBoolean(data, `${p}.consent`),
      };
    })
    .filter((row) => row.name !== "" || row.role.fr !== "" || row.photo);
  return leads.length > 0 ? leads : undefined;
}

/** Campaign budget breakdown. */
export function readCampaignBreakdown(data: FormData) {
  return formRowIndices(data, "breakdown")
    .map((i) => {
      const p = `breakdown.${i}`;
      return {
        label: formLocalized(data, `${p}.label`),
        amountMAD: formRowNumber(data, `${p}.amountMAD`),
      };
    })
    .filter((row) => !(row.label.fr === "" && Number.isNaN(row.amountMAD)));
}
