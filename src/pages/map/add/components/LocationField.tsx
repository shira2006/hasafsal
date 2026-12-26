import { useState, type FormEvent } from "react";
import { ActionIcon, Group, Text, TextInput } from "@mantine/core";
import { friendlyError } from "../../../../lib/errors";
import { MESSAGES } from "../../../../lib/messages";
import { useAsyncAction } from "../../../../hooks/common/useAsyncAction";
import { toast } from "../../../../lib/toast";
import BenchLoader from "../../../../components/common/BenchLoader";
import { LocateIcon, MapIcon } from "../../../../components/common/icons";
import classes from "./LocationField.module.css";

interface Props {
  /** The chosen location as text (address, or "current location" / "chosen on the map") */
  locationLabel: string;
  isResolvingAddress: boolean;
  isCurrentLocation: boolean;
  isChosenOnMap: boolean;
  canUseCurrentLocation: boolean;
  /** Dev only: coordinates, accuracy and source of the location */
  debugInfo?: string;
  /** Search a typed address. Resolves to false if nothing was found. */
  onSearch: (query: string) => Promise<boolean>;
  onUseCurrentLocation: () => void;
  onChooseOnMap: () => void;
}

/**
 * What the user typed in the field. It belongs to the location label that was showing when they typed:
 * as soon as the location changes (dragged, searched, back to current), the draft no longer applies and the
 * field shows the new location. (So there is no effect copying a prop into state.)
 */
interface Draft {
  forLabel: string;
  text: string;
  /** The last search for this text found nothing */
  wasNotFound: boolean;
}

/**
 * One field that shows the chosen location, and where the user can type an address (Enter = search).
 * Inside it: "current location" and "choose on the map" icons; the active one is green.
 */
export default function LocationField({
  locationLabel,
  isResolvingAddress,
  isCurrentLocation,
  isChosenOnMap,
  canUseCurrentLocation,
  debugInfo,
  onSearch,
  onUseCurrentLocation,
  onChooseOnMap,
}: Props) {
  const [savedDraft, setDraft] = useState<Draft | null>(null);
  const draft = savedDraft?.forLabel === locationLabel ? savedDraft : null;
  const fieldText = draft?.text ?? locationLabel;

  const { run: searchAddress, isRunning: isSearching } = useAsyncAction(async (query: string) => {
    try {
      const wasFound = await onSearch(query);
      // When found, the location changes and the draft drops by itself
      if (!wasFound) setDraft({ forLabel: locationLabel, text: fieldText, wasNotFound: true });
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.addressSearchFailed));
    }
  });

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const query = fieldText.trim();
    if (!query || query === locationLabel || isSearching) return;
    searchAddress(query);
  }

  const icons = (
    <Group gap={2} wrap="nowrap">
      {(isResolvingAddress || isSearching) && <BenchLoader size={20} label="מחפשים כתובת" />}
      <ActionIcon
        variant="subtle"
        color={isCurrentLocation ? "leaf" : "ink"}
        size={36}
        className={classes.iconButton}
        data-active={isCurrentLocation || undefined}
        disabled={!canUseCurrentLocation}
        onClick={onUseCurrentLocation}
        aria-label="מיקום נוכחי"
        title="מיקום נוכחי"
      >
        <LocateIcon size={20} strokeWidth={isCurrentLocation ? 2.6 : 2} />
      </ActionIcon>
      <ActionIcon
        variant="subtle"
        color={isChosenOnMap ? "leaf" : "ink"}
        size={36}
        className={classes.iconButton}
        data-active={isChosenOnMap || undefined}
        onClick={onChooseOnMap}
        aria-label="בחירה על המפה"
        title="בחירה על המפה"
      >
        <MapIcon size={20} strokeWidth={isChosenOnMap ? 2.6 : 2} />
      </ActionIcon>
    </Group>
  );

  return (
    <form onSubmit={submitSearch}>
      <TextInput
        label="מיקום"
        type="search"
        enterKeyHint="search"
        placeholder="הקלידו כתובת"
        value={fieldText}
        onChange={(event) => setDraft({ forLabel: locationLabel, text: event.currentTarget.value, wasNotFound: false })}
        onFocus={(event) => event.currentTarget.select()}
        onBlur={() => {
          if (!isSearching) setDraft(null);
        }}
        rightSection={icons}
        rightSectionWidth="auto"
        rightSectionPointerEvents="all"
        classNames={{ input: classes.input, section: classes.section }}
      />
      {import.meta.env.DEV && debugInfo && (
        <Text fz="xs" c="dimmed" dir="ltr" mt={6}>
          dev: {debugInfo}
        </Text>
      )}
      {draft?.wasNotFound && (
        <Text fz="xs" c="danger" mt={6}>
          לא מצאנו את הכתובת. אפשר לנסח אחרת, או לבחור על המפה.
        </Text>
      )}
    </form>
  );
}
