const STORAGE_KEY = "hasafsal-on-way";
/** Benches live for hours, so a short list is enough */
const MAX_REMEMBERED = 30;

function readIds(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return []; // no storage in this browser, or something else wrote there
  }
}

/** Did this browser say "I'm on my way" to the bench? The server counts people but does not tell who. */
export const isOnWay = (benchId: string): boolean => readIds().includes(benchId);

export function rememberOnWay(benchId: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([benchId, ...readIds().filter((id) => id !== benchId)].slice(0, MAX_REMEMBERED)));
  } catch {
    // Not remembered after a reload: the server still counts them once
  }
}
