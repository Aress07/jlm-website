"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type LocalizedValue = { fr?: string; ar?: string; en?: string };
export type RepeaterValue = string | number | boolean | LocalizedValue;

export type RepeaterColumn = {
  /** Field name inside a row: inputs are named `${name}.${index}.${key}`. */
  key: string;
  label: string;
  kind: "text" | "number" | "localized" | "checkbox" | "hidden";
  required?: boolean;
  /** Left-to-right input (URLs, numbers) inside an RTL-capable form. */
  ltr?: boolean;
  hint?: string;
};

const LOCALES = [
  { code: "fr", dir: "ltr" },
  { code: "ar", dir: "rtl" },
  { code: "en", dir: "ltr" },
] as const;

const inputClass = "w-full rounded-md border border-black/10 p-2 text-sm";

/**
 * Rows of typed inputs for an array-of-objects field (project stats and
 * leads, campaign budget breakdown), replacing the raw JSON textareas.
 * Read back on the server by `formRowIndices` in src/lib/admin/form-data.ts.
 * Rows are only added/removed here; the inputs stay uncontrolled.
 */
export function RepeaterField({
  name,
  legend,
  hint,
  columns,
  initialRows,
  addLabel,
  rowLabel,
}: {
  name: string;
  legend: string;
  hint?: string;
  columns: RepeaterColumn[];
  initialRows: Record<string, RepeaterValue | undefined>[];
  addLabel: string;
  rowLabel: string;
}) {
  const baseId = useId();
  const [rows, setRows] = useState(() =>
    initialRows.map((values, i) => ({ id: i, values })),
  );
  const [nextId, setNextId] = useState(initialRows.length);

  function addRow() {
    setRows((current) => [...current, { id: nextId, values: {} }]);
    setNextId((n) => n + 1);
  }

  function removeRow(id: number) {
    setRows((current) => current.filter((row) => row.id !== id));
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {hint && <p className="text-muted -mt-2 text-xs">{hint}</p>}

      {rows.length === 0 && (
        <p className="text-muted text-sm">Aucune ligne pour le moment.</p>
      )}

      {rows.map((row, index) => {
        const prefix = `${name}.${index}`;
        const rowTitle = `${rowLabel} ${index + 1}`;
        return (
          <fieldset
            key={row.id}
            className="flex flex-col gap-2 rounded-xl border border-black/10 p-3"
          >
            <legend className="px-1 text-xs font-semibold">{rowTitle}</legend>
            {columns.map((column) => {
              const fieldName = `${prefix}.${column.key}`;
              const fieldId = `${baseId}-${row.id}-${column.key}`;
              const value = row.values[column.key];

              if (column.kind === "hidden") {
                return (
                  <input
                    key={column.key}
                    type="hidden"
                    name={fieldName}
                    defaultValue={typeof value === "string" ? value : ""}
                  />
                );
              }

              if (column.kind === "checkbox") {
                return (
                  <label
                    key={column.key}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      name={fieldName}
                      defaultChecked={value === true}
                    />
                    {column.label}
                  </label>
                );
              }

              if (column.kind === "localized") {
                const localized =
                  typeof value === "object" && value !== null ? value : {};
                return (
                  <div key={column.key} className="flex flex-col gap-1">
                    <span className="text-sm">{column.label}</span>
                    {/* FR / AR / EN side by side from tablet width up, stacked on phones. */}
                    <div className="grid gap-2 sm:grid-cols-3">
                      {LOCALES.map((locale) => (
                        <div
                          key={locale.code}
                          className="flex items-center gap-2"
                        >
                          <label
                            htmlFor={`${fieldId}-${locale.code}`}
                            className="text-muted w-6 shrink-0 text-xs font-semibold uppercase"
                          >
                            {locale.code}
                          </label>
                          <input
                            id={`${fieldId}-${locale.code}`}
                            name={`${fieldName}.${locale.code}`}
                            dir={locale.dir}
                            required={column.required && locale.code === "fr"}
                            defaultValue={localized[locale.code] ?? ""}
                            aria-label={`${column.label} (${locale.code.toUpperCase()}), ${rowTitle}`}
                            className={inputClass}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <div key={column.key} className="flex flex-col gap-1">
                  <label htmlFor={fieldId} className="text-sm">
                    {column.label}
                  </label>
                  <input
                    id={fieldId}
                    name={fieldName}
                    type={column.kind === "number" ? "number" : "text"}
                    inputMode={column.kind === "number" ? "decimal" : undefined}
                    step={column.kind === "number" ? "any" : undefined}
                    required={column.required}
                    dir={column.ltr ? "ltr" : undefined}
                    defaultValue={
                      typeof value === "string" || typeof value === "number"
                        ? value
                        : ""
                    }
                    className={cn(
                      inputClass,
                      column.kind === "number" && "max-w-40",
                    )}
                  />
                  {column.hint && (
                    <span className="text-muted text-xs">{column.hint}</span>
                  )}
                </div>
              );
            })}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                aria-label={`Supprimer : ${rowTitle}`}
                className="text-danger rounded-md px-3 py-1 text-sm font-medium hover:bg-black/5"
              >
                Supprimer
              </button>
            </div>
          </fieldset>
        );
      })}

      <div>
        <Button type="button" size="sm" variant="secondary" onClick={addRow}>
          {addLabel}
        </Button>
      </div>
    </fieldset>
  );
}
