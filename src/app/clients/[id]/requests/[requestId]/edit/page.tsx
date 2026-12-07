import { Suspense } from "react";
import { updateRequest } from "../../../../requests-actions";
import { RequestForm } from "../../../../_components/request-form";
import { card, h1, muted } from "../../../../_components/ui";
import { getRequest } from "../../../data";

type Params = PageProps<"/clients/[id]/requests/[requestId]/edit">["params"];

async function EditForm({ params }: { params: Params }) {
  const { id, requestId } = await params;
  const { client, request } = await getRequest(id, requestId);
  return (
    <>
      <p className={`mt-1 mb-6 ${muted}`}>For {client.name}</p>
      <RequestForm
        action={updateRequest.bind(null, client.id, request.id)}
        request={request}
        submitLabel="Save changes"
        cancelHref={`/clients/${client.id}/requests/${request.id}`}
      />
    </>
  );
}

export default function EditRequestPage(props: PageProps<"/clients/[id]/requests/[requestId]/edit">) {
  return (
    <div className={card}>
      <h1 className={h1}>Edit content request</h1>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <EditForm params={props.params} />
      </Suspense>
    </div>
  );
}
