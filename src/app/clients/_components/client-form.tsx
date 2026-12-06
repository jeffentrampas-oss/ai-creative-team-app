"use client";

// The form used to add a client and to edit one.
import Link from "next/link";
import { useActionState } from "react";
import { Field } from "./field";
import type { Client, FormState } from "./types";
import { errorBox, primaryButton, secondaryButton } from "./ui";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  client?: Client;
  submitLabel: string;
  cancelHref: string;
};

export function ClientForm({ action, client, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  // After a failed save, show what the person typed instead of the old values.
  const value = (key: keyof Client) => state.values?.[key] ?? (client?.[key] as string | null);
  const err = (key: string) => state.fieldErrors?.[key];

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.error && <p role="alert" className={errorBox}>{state.error}</p>}
      <Field name="name" label="Business name" required defaultValue={value("name")} error={err("name")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="contact_name" label="Contact person" defaultValue={value("contact_name")} error={err("contact_name")} />
        <Field
          name="contact_email"
          label="Contact email"
          type="email"
          defaultValue={value("contact_email")}
          error={err("contact_email")}
        />
        <Field
          name="industry"
          label="Industry"
          placeholder="e.g. Restaurant, Real estate"
          defaultValue={value("industry")}
          error={err("industry")}
        />
        <Field
          name="website"
          label="Website"
          placeholder="example.com"
          defaultValue={value("website")}
          error={err("website")}
        />
      </div>
      <Field name="notes" label="Notes" multiline defaultValue={value("notes")} error={err("notes")} />
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving..." : submitLabel}
        </button>
        <Link href={cancelHref} className={secondaryButton}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
