"use server";

// Server Actions for clients and brand kits. They run on the server.
// Every query goes through the signed-in user's Supabase session, so
// Row Level Security makes sure people can only touch their own rows.
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import type { FormState } from "./_components/types";
import { isEmail, isHexColor, normalizeUrl, orNull, text } from "./_components/validate";

const CLIENT_FIELDS = ["name", "contact_name", "contact_email", "industry", "website", "notes"] as const;
const KIT_FIELDS = [
  "logo_url",
  "primary_color",
  "secondary_color",
  "accent_color",
  "heading_font",
  "body_font",
  "voice",
  "audience",
] as const;

function readFields(formData: FormData, fields: readonly string[]) {
  return Object.fromEntries(fields.map((f) => [f, text(formData, f)])) as Record<string, string>;
}

// Checks the client form. Returns either clean data or the problems to show.
function checkClient(formData: FormData) {
  const values = readFields(formData, CLIENT_FIELDS);
  const fieldErrors: Record<string, string> = {};

  if (!values.name) fieldErrors.name = "Enter the client's name.";
  else if (values.name.length > 120) fieldErrors.name = "Keep the name under 120 characters.";
  if (values.contact_email && !isEmail(values.contact_email))
    fieldErrors.contact_email = "Enter a valid email, like name@example.com.";
  const website = normalizeUrl(values.website);
  if (values.website && !website) fieldErrors.website = "Enter a web address, like example.com.";
  if (values.notes.length > 5000) fieldErrors.notes = "Keep notes under 5,000 characters.";

  if (Object.keys(fieldErrors).length) return { fieldErrors, values };
  return {
    data: {
      name: values.name,
      contact_name: orNull(values.contact_name),
      contact_email: orNull(values.contact_email),
      industry: orNull(values.industry),
      website,
      notes: orNull(values.notes),
    },
  };
}

export async function addClient(_prev: FormState, formData: FormData): Promise<FormState> {
  const checked = checkClient(formData);
  if (!checked.data) return checked;

  const { supabase } = await requireUser();
  const { data: client, error } = await supabase
    .from("clients")
    .insert(checked.data)
    .select("id")
    .single();
  if (error) return { error: error.message, values: readFields(formData, CLIENT_FIELDS) };

  // Every client starts with an empty brand kit, ready to fill in.
  await supabase.from("brand_kits").insert({ client_id: client.id });

  redirect(`/clients/${client.id}`);
}

export async function updateClient(
  clientId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const checked = checkClient(formData);
  if (!checked.data) return checked;

  const { supabase } = await requireUser();
  const { error } = await supabase.from("clients").update(checked.data).eq("id", clientId);
  if (error) return { error: error.message, values: readFields(formData, CLIENT_FIELDS) };

  redirect(`/clients/${clientId}`);
}

export async function deleteClient(clientId: string) {
  const { supabase } = await requireUser();
  // The brand kit is removed with it (on delete cascade).
  const { error } = await supabase.from("clients").delete().eq("id", clientId);
  if (error) redirect(`/clients/${clientId}?error=${encodeURIComponent(error.message)}`);
  redirect("/clients");
}

export async function saveBrandKit(
  clientId: string,
  kitId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readFields(formData, KIT_FIELDS);
  const fieldErrors: Record<string, string> = {};

  const logoUrl = normalizeUrl(values.logo_url);
  if (values.logo_url && !logoUrl) fieldErrors.logo_url = "Enter a link to the logo image.";
  for (const key of ["primary_color", "secondary_color", "accent_color"]) {
    if (values[key] && !isHexColor(values[key]))
      fieldErrors[key] = "Use a hex color with 6 digits, like #1A73E8.";
  }
  for (const key of ["voice", "audience"]) {
    if (values[key].length > 5000) fieldErrors[key] = "Keep this under 5,000 characters.";
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  const kit = {
    logo_url: logoUrl,
    primary_color: orNull(values.primary_color.toUpperCase()),
    secondary_color: orNull(values.secondary_color.toUpperCase()),
    accent_color: orNull(values.accent_color.toUpperCase()),
    heading_font: orNull(values.heading_font),
    body_font: orNull(values.body_font),
    voice: orNull(values.voice),
    audience: orNull(values.audience),
  };

  const { supabase } = await requireUser();
  const { error } = kitId
    ? await supabase.from("brand_kits").update(kit).eq("id", kitId).eq("client_id", clientId)
    : await supabase.from("brand_kits").insert({ ...kit, client_id: clientId });
  if (error) return { error: error.message, values };

  redirect(`/clients/${clientId}`);
}
