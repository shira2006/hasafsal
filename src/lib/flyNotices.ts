/** A box on the screen. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Flight {
  from: Box;
  to: Box;
  photoUrl: string | null;
  /** Without a photo it is a piece of paper with these words, that becomes a pin of this color */
  title: string;
  pinColor: string;
  /** Which way: a notice becoming a pin, or a pin becoming a notice */
  isLeavingBoard: boolean;
}

const DURATION_MS = 720;
const STAGGER_MS = 30;

/** Is moving things around fine with this user? */
export const prefersMotion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Small copies of the notices travel from one place to another (the board <-> the map), on top of everything. Resolves
 * when they have landed, and always removes the copies, also if the browser paused the animations (a hidden tab).
 */
export async function flyNotices(flights: Flight[]): Promise<void> {
  const place = ({ x, y, width, height }: Box) => ({ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
  const copies = flights.map(({ from, to, photoUrl, title, pinColor, isLeavingBoard }, index) => {
    const paper = photoUrl ? {} : { backgroundColor: "#fcfaf4", color: "#2b2d29" };
    const pin = photoUrl ? {} : { backgroundColor: pinColor, color: "transparent" };
    const copy = document.createElement("div");
    Object.assign(copy.style, {
      position: "fixed",
      zIndex: "650",
      pointerEvents: "none",
      overflow: "hidden",
      padding: photoUrl ? "0" : "10px",
      fontWeight: "800",
      fontSize: "24px",
      lineHeight: "1.05",
      background: photoUrl ? `center / cover url(${JSON.stringify(photoUrl)})` : "#fcfaf4",
      border: "3px solid white",
      boxShadow: "0 6px 14px rgb(40 30 15 / 0.45)",
    });
    if (!photoUrl) copy.textContent = title;
    document.body.append(copy);
    const roundness = (box: Box) => (box.width === box.height && box.width < 70 ? "50%" : "3px");
    const animation = copy.animate(
      [
        { ...place(from), ...(isLeavingBoard ? paper : pin), borderRadius: roundness(from), transform: "none" },
        { transform: `rotate(${index % 2 ? 5 : -5}deg)`, offset: 0.5 },
        { ...place(to), ...(isLeavingBoard ? pin : paper), borderRadius: roundness(to), transform: "none" },
      ],
      { duration: DURATION_MS, delay: index * STAGGER_MS, easing: "cubic-bezier(.55,0,.2,1)", fill: "both" }
    );
    return { copy, landed: animation.finished.catch(() => {}) };
  });

  const timeLimit = new Promise((resolve) => setTimeout(resolve, DURATION_MS + flights.length * STAGGER_MS + 250));
  await Promise.race([Promise.all(copies.map(({ landed }) => landed)), timeLimit]);
  for (const { copy } of copies) copy.remove();
}
