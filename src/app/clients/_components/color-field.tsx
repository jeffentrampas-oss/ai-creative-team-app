"use client";

// A hex color box with a color picker next to it. Both stay in sync.
import { useState } from "react";
import { fieldError, input, label as labelClass } from "./ui";

type Props = { name: string; label: string; defaultValue?: string | null; error?: string };

export function ColorField({ name, label, defaultValue, error }: Props) {
  const [value, setValue] = useState(defaultValue ?? "");
  const valid = /^#[0-9A-Fa-f]{6}$/.test(value);
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={valid ? value : "#000000"}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          className="h-10 w-12 shrink-0 cursor-pointer rounded border border-zinc-300 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          id={name}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="#1A73E8"
          maxLength={7}
          aria-invalid={error ? true : undefined}
          className={`${input} mt-0 font-mono`}
        />
      </div>
      {error && <p className={fieldError}>{error}</p>}
    </div>
  );
}
