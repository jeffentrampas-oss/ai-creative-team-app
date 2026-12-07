// Builds the text that the "Copy for Claude" button puts on the clipboard.
// It is pasted into Claude, where the AI Creative Team plugin picks it up
// (the plugin starts when a message mentions "the AI Creative Team" and names
// a client brand with a content request). No AI runs inside this app.
import { FORMATS, GOALS, PLATFORMS, VISUALS, formatDate, labelOf } from "./request-options";
import type { BrandKit, Client, ContentRequest } from "./types";

// Adds "- Label: value" only when there is a value, so empty fields stay out.
function line(label: string, value: string | null | undefined) {
  const text = value?.trim();
  return text ? `- ${label}: ${text}` : null;
}

// Multi-line text (brief, voice, notes) goes on its own lines under the label.
function block(label: string, value: string | null | undefined) {
  const text = value?.trim();
  return text ? `- ${label}:\n${text.replace(/^/gm, "  ")}` : null;
}

function section(title: string, lines: (string | null)[]) {
  const kept = lines.filter((l): l is string => Boolean(l));
  return kept.length ? `## ${title}\n${kept.join("\n")}` : null;
}

export function buildClaudeBrief(client: Client, kit: BrandKit | null, request: ContentRequest) {
  const platform = labelOf(PLATFORMS, request.platform) ?? request.platform;
  const format = labelOf(FORMATS, request.format) ?? request.format;

  // Matches the plugin's own job fields: platform, format and visual (auto|none|image|video).
  const job = section("Content request", [
    line("Title", request.title),
    line("Platform", `${platform} (${request.platform})`),
    line("Format", `${format} (${request.format})`),
    line("Visual", `${labelOf(VISUALS, request.visual) ?? request.visual} (${request.visual})`),
    line("Goal", labelOf(GOALS, request.goal)),
    line("Due date", formatDate(request.due_date)),
    block("Brief", request.brief),
    block("Notes", request.notes),
  ]);

  const details = section("Client details", [
    line("Name", client.name),
    line("Industry", client.industry),
    line("Website", client.website),
    block("About the client", client.notes),
  ]);

  const colors = kit
    ? [
        kit.primary_color && `primary ${kit.primary_color}`,
        kit.secondary_color && `secondary ${kit.secondary_color}`,
        kit.accent_color && `accent ${kit.accent_color}`,
      ].filter(Boolean)
    : [];
  const brand = kit
    ? section("Brand kit", [
        line("Logo", kit.logo_url),
        line("Colors", colors.join(", ")),
        line("Heading font", kit.heading_font),
        line("Body font", kit.body_font),
        block("Brand voice", kit.voice),
        block("Target audience", kit.audience),
      ])
    : null;

  return [
    `Use the AI Creative Team to create content for ${client.name}: ${platform} ${format.toLowerCase()} — "${request.title}".`,
    `If ${client.name} is not onboarded as a brand yet, onboard it first using the client details and brand kit below, then run the content pipeline (strategist, writer, designer if a visual is needed, brand guardian) and bring me the approval package.`,
    job,
    details,
    brand ?? `## Brand kit\nNo brand kit saved in the app yet. Use the brand already onboarded in the plugin, or ask me for the missing details.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
