import { Suspense } from "react";
import { updateClient } from "../../actions";
import { ClientForm } from "../../_components/client-form";
import { card, h1, muted } from "../../_components/ui";
import { getClientWithKit } from "../data";

async function EditForm({ params }: { params: PageProps<"/clients/[id]/edit">["params"] }) {
  const { id } = await params;
  const { client } = await getClientWithKit(id);
  return (
    <ClientForm
      action={updateClient.bind(null, client.id)}
      client={client}
      submitLabel="Save changes"
      cancelHref={`/clients/${client.id}`}
    />
  );
}

export default function EditClientPage(props: PageProps<"/clients/[id]/edit">) {
  return (
    <div className={card}>
      <h1 className={`${h1} mb-6`}>Edit client</h1>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <EditForm params={props.params} />
      </Suspense>
    </div>
  );
}
