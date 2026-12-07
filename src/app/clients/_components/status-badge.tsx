// A small colored label showing a request's status.
import { STATUS_BADGE, STATUSES, type Status } from "./request-options";

export function StatusBadge({ status }: { status: string }) {
  const known = status in STATUSES ? (status as Status) : "draft";
  return (
    <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[known]}`}>
      {STATUSES[known]}
    </span>
  );
}
