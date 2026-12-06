import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { addClient } from "../actions";
import { ClientForm } from "../_components/client-form";
import { card, h1, muted } from "../_components/ui";

// Sends signed-out visitors to /login before they fill in the form.
async function SignedInForm() {
  await requireUser();
  return <ClientForm action={addClient} submitLabel="Add client" cancelHref="/clients" />;
}

export default function NewClientPage() {
  return (
    <div className={card}>
      <h1 className={h1}>Add client</h1>
      <p className={`mt-1 mb-6 ${muted}`}>You can fill in the brand kit on the next page.</p>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <SignedInForm />
      </Suspense>
    </div>
  );
}
