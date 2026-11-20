import { ROUTES } from "./routes";

/** Link to one bench: opens the map centered on it, with the bench panel open (see lib/routes.ts). */
export const benchLink = (benchId: string) => `${location.origin}/#${ROUTES.bench(benchId)}`;

export type ShareResult = "shared" | "copied" | "cancelled";

/** Opens the device's share sheet; if there is none (or it fails), copies the link instead. */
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
  await navigator.clipboard.writeText(url);
  return "copied";
}
