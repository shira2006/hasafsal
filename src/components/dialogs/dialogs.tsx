import type { ReactNode } from "react";
import { Anchor, Button, Center, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useAsyncAction } from "../../hooks/common/useAsyncAction";
import { formatExpiry } from "../../lib/expiry";
import { benchLink, buildBenchShareText, shareWithToasts } from "../../lib/share";
import { palette } from "../../theme/theme";
import type { Bench } from "../../types";
import Cat from "../common/Cat";
import { ShareIcon } from "../common/icons";
import classes from "./dialogs.module.css";

/**
 * All the app's dialogs, in one place. They are opened with a function (`openShareDialog(...)`) from anywhere, like a
 * toast: nothing has to hold the dialog's state. Each one is a Mantine modal (see ModalsProvider in main.tsx).
 */

interface DialogAction {
  label: string;
  variant?: "filled" | "default";
  icon?: ReactNode;
  /** Runs when the button is pressed. The dialog closes afterwards, unless this returns `false` (stay open). */
  onPress: () => unknown;
}

interface ActionDialogOptions {
  title: string;
  description?: ReactNode;
  actions: DialogAction[];
  /** Text of the small link under the buttons that closes the dialog */
  cancelLabel: string;
}

/** The content every action dialog shares: some text, big buttons, and a "cancel" link. */
function ActionDialogContent({ modalId, description, actions, cancelLabel }: Omit<ActionDialogOptions, "title"> & { modalId: string }) {
  // While one action runs, all buttons are disabled (no double taps)
  const { run, isRunning } = useAsyncAction(async (action: DialogAction) => {
    if ((await action.onPress()) !== false) modals.close(modalId);
  });

  return (
    <Stack gap={14} align="stretch">
      <Center>
        <Cat size={84} />
      </Center>
      {description}
      <Stack gap={10}>
        {actions.map((action) => (
          <Button key={action.label} size="lg" variant={action.variant ?? "filled"} leftSection={action.icon} disabled={isRunning} onClick={() => run(action)}>
            {action.label}
          </Button>
        ))}
      </Stack>
      <Anchor component="button" type="button" fz="sm" onClick={() => modals.close(modalId)}>
        {cancelLabel}
      </Anchor>
    </Stack>
  );
}

function openActionDialog({ title, ...content }: ActionDialogOptions) {
  const modalId = `action-dialog-${title}`; // the same dialog is never open twice
  modals.open({
    modalId,
    title,
    withCloseButton: false,
    size: 380,
    children: <ActionDialogContent modalId={modalId} {...content} />,
  });
}

/**
 * Right after a bench is published or updated: tells the user to share it NOW. Sharing is the whole point of the app:
 * a bench only helps if the right people hear about it before the street is cleared. `thankYou` is the title.
 * If the share sheet is closed without sharing, the dialog stays, so the user can try again.
 */
export function openShareDialog(bench: Bench, thankYou: string) {
  openActionDialog({
    title: thankYou,
    description: (
      <>
        <Text fz="md">
          עכשיו כדאי לשתף: שלחו את הקישור לקבוצות של השכונה והבניין, כדי שזה יגיע למי שצריך לפני שמפנים.
        </Text>
        <Text fz="sm" c="dimmed">
          המודעה תישאר על הלוח עד {formatExpiry(bench.expires_at)}.
        </Text>
      </>
    ),
    actions: [
      {
        label: "שיתוף עכשיו",
        icon: <ShareIcon />,
        onPress: async () => {
          const result = await shareWithToasts(benchLink(bench.id), buildBenchShareText(bench));
          return result === "shared" || result === "copied"; // false (cancelled or failed) keeps the dialog open
        },
      },
    ],
    cancelLabel: "לא עכשיו",
  });
}

/** After "לקחתי": asks whether anything is left on the bench. */
export function openLeftoverDialog(onAnswer: (somethingIsLeft: boolean) => void) {
  openActionDialog({
    title: "תתחדשו! נשאר שם עוד משהו?",
    actions: [
      { label: "לא, לקחתי הכול", onPress: () => onAnswer(false) },
      { label: "כן, נשאר משהו", variant: "default", onPress: () => onAnswer(true) },
    ],
    cancelLabel: "ביטול",
  });
}

/** A photo full size, above everything. Closes with the close button, a tap on the backdrop, or Escape. */
export function openPhotoDialog(src: string, alt: string) {
  modals.open({
    size: "auto",
    padding: 0,
    overlayProps: { backgroundOpacity: 0.82, color: palette.overlay },
    closeButtonProps: { "aria-label": "סגירה" },
    classNames: { content: classes.photoContent, header: classes.photoHeader, body: classes.photoBody },
    children: <img className={classes.photo} src={src} alt={alt} />, // tapping the photo itself does not close it
  });
}
