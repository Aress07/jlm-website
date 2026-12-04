/** Labelled single-line input for the admin forms. */
export function TextField({
  name,
  label,
  defaultValue,
  type = "text",
  required = false,
  disabled = false,
  ltr = false,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | number;
  type?: "text" | "number" | "email" | "url" | "password";
  required?: boolean;
  disabled?: boolean;
  /** Left-to-right input (ids, URLs, numbers). */
  ltr?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={type === "number" ? "any" : undefined}
        autoComplete={type === "password" ? "off" : undefined}
        required={required}
        disabled={disabled}
        defaultValue={defaultValue}
        dir={ltr ? "ltr" : undefined}
        aria-describedby={hint ? `${name}-hint` : undefined}
        className="w-full rounded-md border border-black/10 p-3 disabled:opacity-60"
      />
      {hint && (
        <p id={`${name}-hint`} className="text-muted mt-1 text-xs">
          {hint}
        </p>
      )}
    </div>
  );
}
