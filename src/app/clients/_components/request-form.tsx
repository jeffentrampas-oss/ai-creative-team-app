"use client";

// The form used to add a content request and to edit one.
import Link from "next/link";
import { useActionState } from "react";
import { Field } from "./field";
import { FORMATS, GOALS, PLATFORMS, STATUSES, VISUALS } from "./request-options";
import { SelectField } from "./select-field";
import type { ContentRequest, FormState } from "./types";
import { errorBox, primaryButton, secondaryButton } from "./ui";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  request?: ContentRequest;
  submitLabel: string;
  cancelHref: string;
};

export function RequestForm({ action, request, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  // After a failed save, show what the person typed instead of the old values.
  const value = (key: keyof ContentRequest) => state.values?.[key] ?? (request?.[key] as string | null);
  const err = (key: string) => state.fieldErrors?.[key];

  return (
    // The key resets the drop-downs to the typed values after a failed save.
    <form key={JSON.stringify(state.values ?? {})} action={formAction} className="space-y-5" noValidate>
      {state.error && <p role="alert" className={errorBox}>{state.error}</p>}
      <Field
        name="title"
        label="Title"
        required
        placeholder="e.g. New menu launch carousel"
        hint="A short name so you can spot it in the list."
        defaultValue={value("title")}
        error={err("title")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="platform"
          label="Platform"
          required
          options={PLATFORMS}
          emptyLabel="Choose a platform"
          defaultValue={value("platform")}
          error={err("platform")}
        />
        <SelectField
          name="format"
          label="Content type"
          required
          options={FORMATS}
          defaultValue={value("format") ?? "post"}
          error={err("format")}
        />
      </div>
      <Field
        name="brief"
        label="Brief"
        required
        multiline
        placeholder="What should the post say or show? e.g. Announce our 3 new rice bowls, launching Monday. Mention the 20% opening-week discount."
        defaultValue={value("brief")}
        error={err("brief")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="goal"
          label="Goal"
          options={GOALS}
          emptyLabel="No specific goal"
          defaultValue={value("goal")}
          error={err("goal")}
        />
        <SelectField
          name="visual"
          label="Visual"
          options={VISUALS}
          defaultValue={value("visual") ?? "auto"}
          error={err("visual")}
        />
        <Field name="due_date" label="Due date" type="date" defaultValue={value("due_date")} error={err("due_date")} />
        <SelectField
          name="status"
          label="Status"
          options={STATUSES}
          hint="Draft while you're still writing it. Requested when it's ready for the team."
          defaultValue={value("status") ?? "draft"}
          error={err("status")}
        />
      </div>
      <Field
        name="notes"
        label="Notes"
        multiline
        placeholder="Anything else the team should know: links, hashtags, things to avoid."
        defaultValue={value("notes")}
        error={err("notes")}
      />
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
