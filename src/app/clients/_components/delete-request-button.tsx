"use client";

// Asks "are you sure?" before deleting a content request.
import { useTransition } from "react";
import { deleteRequest } from "../requests-actions";
import { dangerButton } from "./ui";

export function DeleteRequestButton({ clientId, requestId }: { clientId: string; requestId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={dangerButton}
      onClick={() => {
        if (confirm("Delete this content request? This can't be undone.")) {
          startTransition(() => deleteRequest(clientId, requestId));
        }
      }}
    >
      {pending ? "Deleting..." : "Delete request"}
    </button>
  );
}
