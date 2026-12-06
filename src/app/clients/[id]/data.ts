// Loads one client and its brand kit for the signed-in user.
// Shows the 404 page if the client doesn't exist or belongs to someone else.
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import type { BrandKit, Client } from "../_components/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getClientWithKit(id: string) {
  if (!UUID.test(id)) notFound();
  const { supabase } = await requireUser();

  const { data: client } = await supabase.from("clients").select("*").eq("id", id).maybeSingle<Client>();
  if (!client) notFound();

  // One kit per client for now; take the oldest if there are ever more.
  const { data: kit } = await supabase
    .from("brand_kits")
    .select("*")
    .eq("client_id", id)
    .order("created_at")
    .limit(1)
    .maybeSingle<BrandKit>();

  return { client, kit };
}
