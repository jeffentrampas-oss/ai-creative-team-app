"use client";

// Copies a ready-to-paste brief for the AI Creative Team plugin and shows "Copied!".
import { useEffect, useState } from "react";
import { muted, primaryButton } from "./ui";

// Older browsers, or pages not on https, have no navigator.clipboard.
// Then fall back to the old "select hidden text and copy" trick.
async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to the fallback below
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  return ok;
}

export function CopyForClaudeButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  // Put the button label back after a couple of seconds.
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={primaryButton}
          onClick={async () => setState((await copyText(text)) ? "copied" : "failed")}
        >
          {state === "copied" ? "Copied!" : "Copy for Claude"}
        </button>
        <span role="status" aria-live="polite" className={muted}>
          {state === "copied" && "Now paste it into Claude to run your AI Creative Team."}
          {state === "failed" && "Couldn't copy. Open the preview below and copy the text by hand."}
        </span>
      </div>
      <details>
        <summary className={`${muted} cursor-pointer hover:underline`}>Preview what gets copied</summary>
        <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-50 p-4 text-sm text-black dark:bg-zinc-950 dark:text-zinc-50">
          {text}
        </pre>
      </details>
    </div>
  );
}
