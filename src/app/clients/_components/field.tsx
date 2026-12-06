// One labelled form field with its error message underneath.
import { fieldError, input, label as labelClass } from "./ui";

type FieldProps = {
  name: string;
  label: string;
  defaultValue?: string | null;
  error?: string;
  hint?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  multiline?: boolean;
  autoComplete?: string;
};

export function Field({ name, label, defaultValue, error, hint, multiline, ...rest }: FieldProps) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  const shared = {
    id: name,
    name,
    defaultValue: defaultValue ?? "",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: input,
  };
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {rest.required && <span className="text-red-600"> *</span>}
      </label>
      {multiline ? <textarea rows={4} {...shared} placeholder={rest.placeholder} /> : <input {...shared} {...rest} />}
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
