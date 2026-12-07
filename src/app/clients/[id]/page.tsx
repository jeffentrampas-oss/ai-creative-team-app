import { Suspense } from "react";
import Link from "next/link";
import { DeleteClientButton } from "../_components/delete-client-button";
import { requireUser } from "@/lib/auth";
import { FORMATS, PLATFORMS, formatDate, labelOf } from "../_components/request-options";
import { StatusBadge } from "../_components/status-badge";
import type { BrandKit, ContentRequest } from "../_components/types";
import { card, errorBox, h1, h2, muted, primaryButton, secondaryButton } from "../_components/ui";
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

type RequestRow = Pick<ContentRequest, "id" | "title" | "platform" | "format" | "due_date" | "status">;

// The client's content requests: open ones first (soonest due date on top), done ones last.
async function RequestList({ clientId }: { clientId: string }) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("content_requests")
    .select("id, title, platform, format, due_date, status")
    .eq("client_id", clientId)
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .returns<RequestRow[]>();

  if (error) {
    return (
      <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
        Couldn&apos;t load content requests: {error.message}. If this says the table doesn&apos;t exist, run the
        newest database setup file in the README first.
      </p>
    );
  }
  if (!data.length) {
    return <p className={muted}>No content requests yet. Ask the team for a post, a reel, an email and more.</p>;
  }

  const rows = [...data.filter((r) => r.status !== "done"), ...data.filter((r) => r.status === "done")];
  return (
    <ul className="-mx-8 divide-y divide-zinc-200 dark:divide-zinc-800">
      {rows.map((r) => (
        <li key={r.id}>
          <Link
            href={`/clients/${clientId}/requests/${r.id}`}
            className="flex items-center gap-4 px-8 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-black dark:text-zinc-50">{r.title}</span>
              <span className={`block truncate ${muted}`}>
                {[labelOf(PLATFORMS, r.platform), labelOf(FORMATS, r.format), r.due_date && `Due ${formatDate(r.due_date)}`]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <StatusBadge status={r.status} />
            <span aria-hidden className="text-zinc-400">
              ›
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function RequestsSection({ clientId }: { clientId: string }) {
  return (
    <section className={card}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className={h2}>Content requests</h2>
        <Link href={`/clients/${clientId}/requests/new`} className={primaryButton}>
          New content request
        </Link>
      </div>
      <Suspense fallback={<p className={muted}>Loading requests...</p>}>
        <RequestList clientId={clientId} />
      </Suspense>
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

      <RequestsSection clientId={client.id} />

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
