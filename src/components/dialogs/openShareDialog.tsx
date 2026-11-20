import { modals } from "@mantine/modals";
import type { Item } from "../../types";
import ShareBenchPrompt from "./ShareBenchPrompt";

const SHARE_MODAL_ID = "share-bench";

/**
 * Opens the "share it now" dialog from anywhere: right after a bench is published or updated.
 * It is a global dialog (like a toast): nothing has to hold its state, and only one can be open at a time.
 * `thankYou` is the title.
 */
export function openShareDialog(bench: Item, thankYou: string) {
  modals.open({
    modalId: SHARE_MODAL_ID,
    title: thankYou,
    withCloseButton: false,
    size: 380,
    children: <ShareBenchPrompt bench={bench} onDone={() => modals.close(SHARE_MODAL_ID)} />,
  });
}
