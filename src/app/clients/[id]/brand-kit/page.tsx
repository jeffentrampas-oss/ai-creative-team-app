import { Suspense } from "react";
import { saveBrandKit } from "../../actions";
import { BrandKitForm } from "../../_components/brand-kit-form";
import { card, h1, muted } from "../../_components/ui";
import { getClientWithKit } from "../data";

async function KitEditor({ params }: { params: PageProps<"/clients/[id]/brand-kit">["params"] }) {
  const { id } = await params;
  const { client, kit } = await getClientWithKit(id);
  return (
    <>
      <h1 className={h1}>Brand kit</h1>
      <p className={`mt-1 mb-8 ${muted}`}>{client.name}</p>
      <BrandKitForm
        action={saveBrandKit.bind(null, client.id, kit?.id ?? null)}
        kit={kit}
        cancelHref={`/clients/${client.id}`}
      />
    </>
  );
}

export default function BrandKitPage(props: PageProps<"/clients/[id]/brand-kit">) {
  return (
    <div className={card}>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <KitEditor params={props.params} />
      </Suspense>
    </div>
  );
}
