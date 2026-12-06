import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { card, h1, muted, primaryButton } from "./_components/ui";

type Row = {
  id: string;
  name: string;
  industry: string | null;
  contact_name: string | null;
  brand_kits: { logo_url: string | null; primary_color: string | null }[];
};

// Reads the signed-in user's clients. RLS means only their own rows come back.
async function ClientList() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, industry, contact_name, brand_kits(logo_url, primary_color)")
    .order("name")
    .returns<Row[]>();

  if (error) {
    return (
      <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
        Couldn&apos;t load clients: {error.message}. If this says the table doesn&apos;t exist, run the
        database setup in the README first.
      </p>
    );
  }

  if (!data.length) {
    return (
      <div className={`${card} text-center`}>
        <p className="text-black dark:text-zinc-50">No clients yet.</p>
        <p className={`mt-1 ${muted}`}>Add your first client to start their brand kit.</p>
        <Link href="/clients/new" className={`mt-6 ${primaryButton}`}>
          Add client
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl bg-white shadow-sm dark:divide-zinc-800 dark:bg-zinc-900">
      {data.map((client) => {
        const kit = client.brand_kits[0];
        return (
          <li key={client.id}>
            <Link
              href={`/clients/${client.id}`}
              className="flex items-center gap-4 px-6 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg font-semibold text-white"
                style={{ backgroundColor: kit?.primary_color ?? "#71717a" }}
              >
                {kit?.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={kit.logo_url} alt="" className="h-full w-full bg-white object-contain" />
                ) : (
                  client.name.charAt(0).toUpperCase()
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-black dark:text-zinc-50">{client.name}</span>
                <span className={`block truncate ${muted}`}>
                  {[client.industry, client.contact_name].filter(Boolean).join(" · ") || "No details yet"}
                </span>
              </span>
              <span aria-hidden className="text-zinc-400">
                ›
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function ClientsPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className={h1}>Clients</h1>
          <p className={`mt-1 ${muted}`}>The businesses you create content for.</p>
        </div>
        <Link href="/clients/new" className={primaryButton}>
          Add client
        </Link>
      </div>
      <Suspense fallback={<p className={muted}>Loading clients...</p>}>
        <ClientList />
      </Suspense>
    </>
  );
}
