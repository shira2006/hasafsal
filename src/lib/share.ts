/** Link to one bench: opens the map centered on it, with the bench selected. */
export const benchLink = (benchId: string) => `${location.origin}/#/b/${benchId}`;

/** The bench id from a shared link hash (#/b/<id>), or null. */
export function benchIdFromHash(hash = location.hash): string | null {
  const match = /^#\/b\/([0-9a-f-]{36})$/i.exec(hash);
  return match ? match[1] : null;
}

/** True if the app was opened from a shared bench link (#/b/<id>). Then the map starts on that bench, not on the user. */
export const openedWithBenchLink = () => benchIdFromHash() !== null;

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
