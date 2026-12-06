import { Suspense } from "react";
import Link from "next/link";
import { DeleteClientButton } from "../_components/delete-client-button";
import type { BrandKit } from "../_components/types";
import { card, errorBox, h1, h2, muted, secondaryButton } from "../_components/ui";
import { getClientWithKit } from "./data";

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-black dark:text-zinc-50">
        {children || <span className="text-zinc-400">Not set</span>}
      </dd>
    </div>
  );
}

function Swatch({ label, color }: { label: string; color: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="h-10 w-10 rounded-lg border border-zinc-200 dark:border-zinc-700"
        style={{ backgroundColor: color ?? "transparent" }}
      />
      <span>
        <span className="block text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</span>
        <span className="font-mono text-sm text-black dark:text-zinc-50">{color ?? "Not set"}</span>
      </span>
    </div>
  );
}

function BrandKitView({ kit, editHref }: { kit: BrandKit | null; editHref: string }) {
  const empty =
    !kit ||
    ![kit.logo_url, kit.primary_color, kit.secondary_color, kit.accent_color, kit.heading_font, kit.body_font, kit.voice, kit.audience].some(Boolean);

  return (
    <section className={card}>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className={h2}>Brand kit</h2>
        <Link href={editHref} className={secondaryButton}>
          {empty ? "Set up brand kit" : "Edit brand kit"}
        </Link>
      </div>
      {empty ? (
        <p className={muted}>No brand details yet. Add the logo, colors, fonts, voice and audience.</p>
      ) : (
        <div className="space-y-6">
          {kit!.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={kit!.logo_url}
              alt="Logo"
              className="h-20 max-w-xs rounded-lg border border-zinc-200 bg-white object-contain p-2 dark:border-zinc-700"
            />
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <Swatch label="Primary" color={kit!.primary_color} />
            <Swatch label="Secondary" color={kit!.secondary_color} />
            <Swatch label="Accent" color={kit!.accent_color} />
          </div>
          <dl className="grid gap-6 sm:grid-cols-2">
            <Detail label="Heading font">{kit!.heading_font}</Detail>
            <Detail label="Body font">{kit!.body_font}</Detail>
            <Detail label="Brand voice">{kit!.voice}</Detail>
            <Detail label="Target audience">{kit!.audience}</Detail>
          </dl>
        </div>
      )}
    </section>
  );
}

async function ClientDetail({ params, searchParams }: PageProps<"/clients/[id]">) {
  const { id } = await params;
  const { error } = await searchParams;
  const { client, kit } = await getClientWithKit(id);

  return (
    <div className="space-y-6">
      <Link href="/clients" className={`${muted} hover:underline`}>
        ‹ All clients
      </Link>
      {typeof error === "string" && <p role="alert" className={errorBox}>{error}</p>}

      <section className={card}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className={h1}>{client.name}</h1>
          <Link href={`/clients/${client.id}/edit`} className={secondaryButton}>
            Edit details
          </Link>
        </div>
        <dl className="grid gap-6 sm:grid-cols-2">
          <Detail label="Contact person">{client.contact_name}</Detail>
          <Detail label="Contact email">
            {client.contact_email && (
              <a href={`mailto:${client.contact_email}`} className="underline">
                {client.contact_email}
              </a>
            )}
          </Detail>
          <Detail label="Industry">{client.industry}</Detail>
          <Detail label="Website">
            {client.website && (
              <a href={client.website} target="_blank" rel="noopener noreferrer" className="underline">
                {client.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </a>
            )}
          </Detail>
          <div className="sm:col-span-2">
            <Detail label="Notes">{client.notes}</Detail>
          </div>
        </dl>
      </section>

      <BrandKitView kit={kit} editHref={`/clients/${client.id}/brand-kit`} />

      <div className="flex justify-end">
        <DeleteClientButton clientId={client.id} name={client.name} />
      </div>
    </div>
  );
}

export default function ClientPage(props: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<p className={muted}>Loading client...</p>}>
      <ClientDetail {...props} />
    </Suspense>
  );
}
