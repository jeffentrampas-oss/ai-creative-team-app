// One labelled drop-down list with its error message underneath.
import { fieldError, input, label as labelClass } from "./ui";

type Props = {
  name: string;
  label: string;
  options: Record<string, string>;
  defaultValue?: string | null;
  error?: string;
  hint?: string;
  required?: boolean;
  // Text for an empty first choice, for fields that are optional.
  emptyLabel?: string;
};

export function SelectField({ name, label, options, defaultValue, error, hint, required, emptyLabel }: Props) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={input}
      >
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1 text-xs text-zinc-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className={fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}
