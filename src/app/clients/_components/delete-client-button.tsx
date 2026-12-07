"use client";

// Asks "are you sure?" before deleting a client and its brand kit.
import { useTransition } from "react";
import { deleteClient } from "../actions";
import { dangerButton } from "./ui";

export function DeleteClientButton({ clientId, name }: { clientId: string; name: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={dangerButton}
      onClick={() => {
        if (confirm(`Delete ${name} with its brand kit and content requests? This can't be undone.`)) {
          startTransition(() => deleteClient(clientId));
        }
      }}
    >
      {pending ? "Deleting..." : "Delete client"}
    </button>
  );
}
