"use server";

// Server Actions for content requests. They run on the server.
// Every query goes through the signed-in user's Supabase session, so
// Row Level Security makes sure people can only touch their own rows.
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { FORMATS, GOALS, PLATFORMS, STATUSES, VISUALS } from "./_components/request-options";
import type { FormState } from "./_components/types";
import { orNull, text } from "./_components/validate";

const REQUEST_FIELDS = ["title", "platform", "format", "brief", "goal", "visual", "due_date", "status", "notes"] as const;

function readFields(formData: FormData) {
  return Object.fromEntries(REQUEST_FIELDS.map((f) => [f, text(formData, f)])) as Record<string, string>;
}

// A real calendar date in the form 2026-12-31.
function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

// Checks the request form. Returns either clean data or the problems to show.
function checkRequest(formData: FormData) {
  const values = readFields(formData);
  const fieldErrors: Record<string, string> = {};

  if (!values.title) fieldErrors.title = "Give the request a short title.";
  else if (values.title.length > 160) fieldErrors.title = "Keep the title under 160 characters.";
  if (!(values.platform in PLATFORMS)) fieldErrors.platform = "Choose a platform.";
  if (!(values.format in FORMATS)) fieldErrors.format = "Choose a content type.";
  if (!values.brief) fieldErrors.brief = "Describe what you want the team to make.";
  else if (values.brief.length > 5000) fieldErrors.brief = "Keep the brief under 5,000 characters.";
  if (values.goal && !(values.goal in GOALS)) fieldErrors.goal = "Choose a goal from the list.";
  if (!(values.visual in VISUALS)) fieldErrors.visual = "Choose a visual option.";
  if (values.due_date && !isDate(values.due_date)) fieldErrors.due_date = "Pick a date from the calendar.";
  if (!(values.status in STATUSES)) fieldErrors.status = "Choose a status.";
  if (values.notes.length > 5000) fieldErrors.notes = "Keep notes under 5,000 characters.";

  if (Object.keys(fieldErrors).length) return { fieldErrors, values };
  return {
    data: {
      title: values.title,
      platform: values.platform,
      format: values.format,
      brief: values.brief,
      goal: orNull(values.goal),
      visual: values.visual,
      due_date: orNull(values.due_date),
      status: values.status,
      notes: orNull(values.notes),
    },
  };
}

export async function addRequest(clientId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const checked = checkRequest(formData);
  if (!checked.data) return checked;

  const { supabase } = await requireUser();
  const { data: request, error } = await supabase
    .from("content_requests")
    .insert({ ...checked.data, client_id: clientId })
    .select("id")
    .single();
  if (error) return { error: error.message, values: readFields(formData) };

  redirect(`/clients/${clientId}/requests/${request.id}`);
}

export async function updateRequest(
  clientId: string,
  requestId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const checked = checkRequest(formData);
  if (!checked.data) return checked;

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("content_requests")
    .update(checked.data)
    .eq("id", requestId)
    .eq("client_id", clientId);
  if (error) return { error: error.message, values: readFields(formData) };

  redirect(`/clients/${clientId}/requests/${requestId}`);
}

// The quick status change on the request page.
export async function setRequestStatus(clientId: string, requestId: string, formData: FormData) {
  const status = text(formData, "status");
  const back = `/clients/${clientId}/requests/${requestId}`;
  if (!(status in STATUSES)) redirect(`${back}?error=${encodeURIComponent("Choose a status from the list.")}`);

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("content_requests")
    .update({ status })
    .eq("id", requestId)
    .eq("client_id", clientId);
  if (error) redirect(`${back}?error=${encodeURIComponent(error.message)}`);
  redirect(back);
}

export async function deleteRequest(clientId: string, requestId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("content_requests")
    .delete()
    .eq("id", requestId)
    .eq("client_id", clientId);
  if (error) redirect(`/clients/${clientId}/requests/${requestId}?error=${encodeURIComponent(error.message)}`);
  redirect(`/clients/${clientId}`);
}
