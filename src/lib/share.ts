import type { Bench } from "../types";
import { MESSAGES } from "./messages";
import { ROUTES } from "./routes";
import { toast } from "./toast";

/** Link to one bench: opens the map centered on it, with the bench panel open (see lib/routes.ts). */
export const benchLink = (benchId: string) => `${location.origin}/#${ROUTES.bench(benchId)}`;

/**
 * The message to post in a neighbourhood group about a bench: what it is and where it is, in words, so the message
 * is useful even before anyone opens the link (the link then shows the photo and the exact spot).
 */
export function buildBenchShareText({ description, address }: Pick<Bench, "description" | "address">): string {
  const lines = ["יש משהו למסירה ברחוב, בחינם:"];
  if (description?.trim()) lines.push(description.trim());
  if (address) lines.push(`כתובת: ${address}`);
  lines.push("תמונה ומיקום מדויק בקישור (כדאי להזדרז, לפני שמפנים):");
  return lines.join("\n");
}

export type ShareResult = "shared" | "copied" | "cancelled";

/**
 * Opens the device's share sheet (WhatsApp, Facebook, ... on a phone). Where there is none (desktop), or it fails,
 * the message and the link are copied together, ready to paste into a group.
 */
export async function shareLink(url: string, text: string): Promise<ShareResult> {
  if (navigator.share) {
    try {
      await navigator.share({ title: "הספסל", text, url });
      return "shared";
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return "cancelled";
      // otherwise fall through to copying
    }
  }
  await navigator.clipboard.writeText(`${text}\n${url}`);
  return "copied";
}

/**
 * Shares a link and tells the user what happened with a toast (copied, or failed).
 * Resolves to the result, or null if sharing failed. This is what the buttons call.
 */
export async function shareWithToasts(url: string, text: string): Promise<ShareResult | null> {
  try {
    const result = await shareLink(url, text);
    if (result === "copied") toast.success(MESSAGES.linkCopied);
    return result;
  } catch {
    toast.error(MESSAGES.shareFailed);
    return null;
  }
}
