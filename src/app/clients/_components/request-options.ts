// The choices for a content request. These must match the lists in
// supabase/migrations/20261208000000_content_requests.sql.
// Platforms and formats follow the AI Creative Team plugin's job fields.

export const PLATFORMS = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  x: "X (Twitter)",
  threads: "Threads",
  youtube: "YouTube",
  pinterest: "Pinterest",
  bluesky: "Bluesky",
  email: "Email",
  blog: "Blog",
  web: "Website page",
} as const;

export const FORMATS = {
  post: "Post",
  carousel: "Carousel",
  reel: "Reel / short video",
  story: "Story",
  video: "Long video",
  article: "Article",
  newsletter: "Newsletter",
  ad: "Ad",
} as const;

export const GOALS = {
  awareness: "Awareness (get seen)",
  engagement: "Engagement (likes, comments, shares)",
  traffic: "Traffic (clicks to a site)",
  leads: "Leads (sign-ups, enquiries)",
  sales: "Sales",
  education: "Education (teach something)",
  community: "Community (build loyalty)",
} as const;

export const VISUALS = {
  auto: "Let the team decide",
  none: "Text only",
  image: "Image",
  video: "Video",
} as const;

export const STATUSES = {
  draft: "Draft",
  requested: "Requested",
  in_progress: "In progress",
  done: "Done",
} as const;

export type Status = keyof typeof STATUSES;

// Colors for the little status label.
export const STATUS_BADGE: Record<Status, string> = {
  draft: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  requested: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  in_progress: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  done: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
};

// Looks up the label for a stored value, e.g. labelOf(PLATFORMS, "x") -> "X (Twitter)".
export function labelOf<T extends Record<string, string>>(options: T, value: string | null | undefined) {
  return value && value in options ? options[value as keyof T] : null;
}

// Shows a date saved as "2026-12-12" as "Sat, 12 Dec 2026", without time-zone shifts.
export function formatDate(value: string | null) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
