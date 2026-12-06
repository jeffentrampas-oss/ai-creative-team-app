"use client";

// The form for a client's brand kit: logo, colors, fonts, voice and audience.
import Link from "next/link";
import { useActionState } from "react";
import { ColorField } from "./color-field";
import { Field } from "./field";
import type { BrandKit, FormState } from "./types";
import { errorBox, h2, primaryButton, secondaryButton } from "./ui";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  kit: BrandKit | null;
  cancelHref: string;
};

export function BrandKitForm({ action, kit, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const value = (key: keyof BrandKit) => state.values?.[key] ?? (kit?.[key] as string | null);
  const err = (key: string) => state.fieldErrors?.[key];

  return (
    // The key makes the color boxes start fresh with the typed values after a failed save.
    <form key={JSON.stringify(state.values ?? {})} action={formAction} className="space-y-8" noValidate>
      {state.error && <p role="alert" className={errorBox}>{state.error}</p>}

      <section className="space-y-4">
        <h2 className={h2}>Logo</h2>
        <Field
          name="logo_url"
          label="Logo link"
          placeholder="https://example.com/logo.png"
          hint="Paste a link to the logo image (PNG, JPG or SVG)."
          defaultValue={value("logo_url")}
          error={err("logo_url")}
        />
      </section>

      <section className="space-y-4">
        <h2 className={h2}>Colors</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField name="primary_color" label="Primary" defaultValue={value("primary_color")} error={err("primary_color")} />
          <ColorField name="secondary_color" label="Secondary" defaultValue={value("secondary_color")} error={err("secondary_color")} />
          <ColorField name="accent_color" label="Accent" defaultValue={value("accent_color")} error={err("accent_color")} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className={h2}>Fonts</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="heading_font" label="Heading font" placeholder="e.g. Montserrat" defaultValue={value("heading_font")} error={err("heading_font")} />
          <Field name="body_font" label="Body font" placeholder="e.g. Inter" defaultValue={value("body_font")} error={err("body_font")} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className={h2}>Voice and audience</h2>
        <Field
          name="voice"
          label="Brand voice"
          multiline
          placeholder="e.g. Warm, playful, never pushy. Short sentences. No jargon."
          defaultValue={value("voice")}
          error={err("voice")}
        />
        <Field
          name="audience"
          label="Target audience"
          multiline
          placeholder="e.g. Young professionals in Metro Manila who order lunch online."
          defaultValue={value("audience")}
          error={err("audience")}
        />
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving..." : "Save brand kit"}
        </button>
        <Link href={cancelHref} className={secondaryButton}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
