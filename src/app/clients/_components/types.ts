// Shapes of the rows in the clients and brand_kits tables
// (see supabase/migrations/20261207000000_clients_and_brand_kits.sql).

export type Client = {
  id: string;
  name: string;
  contact_name: string | null;
  contact_email: string | null;
  industry: string | null;
  website: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type BrandKit = {
  id: string;
  client_id: string;
  name: string;
  logo_url: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  heading_font: string | null;
  body_font: string | null;
  voice: string | null;
  audience: string | null;
};

// What a form's Server Action sends back when something needs fixing.
// `values` holds what the person typed, so the form can show it again.
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export type ContentRequest = {
  id: string;
  client_id: string;
  title: string;
  platform: string;
  format: string;
  brief: string;
  goal: string | null;
  visual: string;
  due_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
