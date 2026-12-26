import type { Bench } from "../types";

/**
 * A bench has ONE text in the database (`description`). On the board it is a headline and the small print under it:
 * the first line is the headline. Texts written before the board existed are one paragraph, so a long first line is cut
 * at its first sentence or comma.
 */
export const MAX_TITLE_LENGTH = 60;
/** The database refuses a longer description. */
const MAX_DESCRIPTION_LENGTH = 500;

export interface NoticeText {
  title: string;
  details: string;
}

/** Where a long first line can be cut: after a sentence, a comma or a dash. */
const BREAK = /[.,;:!?]\s|\s[-–]\s/;

export function splitDescription(description: string | null | undefined): NoticeText {
  const text = description?.trim() ?? "";
  const [firstLine, ...others] = text.split("\n");
  const rest = others.join("\n").trim();
  if (firstLine.length <= MAX_TITLE_LENGTH) return { title: firstLine.trim(), details: rest };

  const cut = firstLine.slice(0, MAX_TITLE_LENGTH).search(BREAK);
  // No natural place to cut: cut between two words, and keep the whole text below so nothing is lost
  if (cut < 0) {
    const words = firstLine.slice(0, MAX_TITLE_LENGTH - 1);
    return { title: `${words.slice(0, words.lastIndexOf(" ") > 0 ? words.lastIndexOf(" ") : undefined)}…`, details: text };
  }
  const afterTitle = firstLine.slice(cut).replace(/^[\s.,;:!?–-]+/, "");
  return { title: firstLine.slice(0, cut).trim(), details: [afterTitle, rest].filter(Boolean).join("\n") };
}

/** An existing description as the two fields of the form. Nothing is written twice: with no real headline it is all details. */
export function formText(description: string): NoticeText {
  const split = splitDescription(description);
  const text = description.trim();
  return split.details === text ? { title: "", details: text } : split;
}

/** How long each field may be, so that together (with the line break) they fit in the database. */
export const fieldLimits = ({ title, details }: NoticeText) => ({
  title: Math.max(0, Math.min(MAX_TITLE_LENGTH, MAX_DESCRIPTION_LENGTH - details.length - 1)),
  details: MAX_DESCRIPTION_LENGTH - title.length - 1,
});

/** The two fields of the form, as the one text that is saved. */
export const joinDescription = ({ title, details }: NoticeText): string => [title.trim(), details.trim()].filter(Boolean).join("\n");

/** What a notice says: the headline is never empty, and old benches' separate location note comes last. */
export function noticeText(bench: Pick<Bench, "description" | "location_note">): NoticeText {
  const { title, details } = splitDescription(bench.description);
  return { title: title || "בואו לראות", details: [details, bench.location_note].filter(Boolean).join("\n") };
}
