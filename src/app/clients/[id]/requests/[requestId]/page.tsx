import { Suspense } from "react";
import Link from "next/link";
import { setRequestStatus } from "../../../requests-actions";
import { DeleteRequestButton } from "../../../_components/delete-request-button";
import { FORMATS, GOALS, PLATFORMS, STATUSES, VISUALS, formatDate, labelOf } from "../../../_components/request-options";
import { StatusBadge } from "../../../_components/status-badge";
import { card, errorBox, h1, h2, input, muted, secondaryButton } from "../../../_components/ui";
import { getClientWithKit, getRequest } from "../../data";
import { buildClaudeBrief } from "../../../_components/claude-brief";
import { CopyForClaudeButton } from "../../../_components/copy-for-claude-button";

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

async function RequestDetail({ params, searchParams }: PageProps<"/clients/[id]/requests/[requestId]">) {
  const { id, requestId } = await params;
  const { error } = await searchParams;
  // The full client and brand kit are only needed for the "Copy for Claude" text.
  const [{ client, request }, { client: fullClient, kit }] = await Promise.all([
    getRequest(id, requestId),
    getClientWithKit(id),
  ]);
  const base = `/clients/${client.id}/requests/${request.id}`;

  return (
    <div className="space-y-6">
      <Link href={`/clients/${client.id}`} className={`${muted} hover:underline`}>
        ‹ {client.name}
      </Link>
      {typeof error === "string" && <p role="alert" className={errorBox}>{error}</p>}

      <section className={card}>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className={h1}>{request.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={request.status} />
              <span className={muted}>
                {labelOf(PLATFORMS, request.platform)} · {labelOf(FORMATS, request.format)}
              </span>
            </div>
          </div>
          <Link href={`${base}/edit`} className={secondaryButton}>
            Edit request
          </Link>
        </div>

        <dl className="grid gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Detail label="Brief">{request.brief}</Detail>
          </div>
          <Detail label="Goal">{labelOf(GOALS, request.goal)}</Detail>
          <Detail label="Visual">{labelOf(VISUALS, request.visual)}</Detail>
          <Detail label="Due date">{formatDate(request.due_date)}</Detail>
          <Detail label="Created">{formatDate(request.created_at.slice(0, 10))}</Detail>
          <div className="sm:col-span-2">
            <Detail label="Notes">{request.notes}</Detail>
          </div>
        </dl>
      </section>

      <section className={card}>
        <h2 className={h2}>Make it with Claude</h2>
        <p className={`${muted} mb-4 mt-1`}>
          Copies this request, the client details and the brand kit as one brief. Paste it into Claude with
          the AI Creative Team plugin installed.
        </p>
        <CopyForClaudeButton text={buildClaudeBrief(fullClient, kit, request)} />
      </section>

      <section className={card}>
        <form action={setRequestStatus.bind(null, client.id, request.id)} className="flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <label htmlFor="status" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Change status
            </label>
            <select id="status" name="status" defaultValue={request.status} className={input}>
              {Object.entries(STATUSES).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className={secondaryButton}>
            Update status
          </button>
        </form>
      </section>

      <div className="flex justify-end">
        <DeleteRequestButton clientId={client.id} requestId={request.id} />
      </div>
    </div>
  );
}

export default function RequestPage(props: PageProps<"/clients/[id]/requests/[requestId]">) {
  return (
    <Suspense fallback={<p className={muted}>Loading request...</p>}>
      <RequestDetail {...props} />
    </Suspense>
  );
}
