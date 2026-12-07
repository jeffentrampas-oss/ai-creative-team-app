import { Suspense } from "react";
import { addRequest } from "../../../requests-actions";
import { RequestForm } from "../../../_components/request-form";
import { card, h1, muted } from "../../../_components/ui";
import { getClientWithKit } from "../../data";

async function NewRequestForm({ params }: { params: PageProps<"/clients/[id]/requests/new">["params"] }) {
  const { id } = await params;
  const { client } = await getClientWithKit(id);
  return (
    <>
      <p className={`mt-1 mb-6 ${muted}`}>For {client.name}</p>
      <RequestForm
        action={addRequest.bind(null, client.id)}
        submitLabel="Save request"
        cancelHref={`/clients/${client.id}`}
      />
    </>
  );
}

export default function NewRequestPage(props: PageProps<"/clients/[id]/requests/new">) {
  return (
    <div className={card}>
      <h1 className={h1}>New content request</h1>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <NewRequestForm params={props.params} />
      </Suspense>
    </div>
  );
}
