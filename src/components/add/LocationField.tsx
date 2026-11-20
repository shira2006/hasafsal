import { useEffect, useState, type FormEvent } from "react";
import { MESSAGES } from "../../lib/messages";
import { ActionIcon, Group, Text, TextInput } from "@mantine/core";
import { friendlyError } from "../../lib/errors";
import { useToasts } from "../../hooks/useToasts";
import BenchLoader from "../common/BenchLoader";
import { LocateIcon, MapIcon } from "../common/icons";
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
 * One field that shows the chosen location, and where the user can type an address (Enter = search).
 * Inside it: "current location" and "choose on the map" icons; the active one is pink.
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
  const toast = useToasts();
  const [fieldText, setFieldText] = useState(locationLabel);
  const [isSearching, setIsSearching] = useState(false);
  const [wasNotFound, setWasNotFound] = useState(false);

  // When the location changes (dragged, searched, back to current), show the new one
  useEffect(() => {
    setFieldText(locationLabel);
    setWasNotFound(false);
  }, [locationLabel]);

  async function search(event: FormEvent) {
    event.preventDefault();
    const query = fieldText.trim();
    if (!query || query === locationLabel || isSearching) return;
    setIsSearching(true);
    setWasNotFound(false);
    try {
      const found = await onSearch(query);
      setWasNotFound(!found);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.addressSearchFailed));
    } finally {
      setIsSearching(false);
    }
  }

  const icons = (
    <Group gap={2} wrap="nowrap">
      {(isResolvingAddress || isSearching) && <BenchLoader size={20} label="מחפשים כתובת" />}
      <ActionIcon
        variant="subtle"
        color={isCurrentLocation ? "pink" : "ink"}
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
        color={isChosenOnMap ? "pink" : "ink"}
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
    <form onSubmit={search}>
      <TextInput
        label="מיקום"
        type="search"
        enterKeyHint="search"
        placeholder="הקלידו כתובת"
        value={fieldText}
        onChange={(event) => {
          setFieldText(event.currentTarget.value);
          setWasNotFound(false);
        }}
        onFocus={(event) => event.currentTarget.select()}
        onBlur={() => {
          if (!isSearching) setFieldText(locationLabel);
        }}
        rightSection={icons}
        rightSectionWidth="auto"
        rightSectionPointerEvents="all"
        classNames={{ input: classes.input, section: classes.section }}
      />
      {import.meta.env.DEV && debugInfo && (
        <Text fz={13} c="dimmed" dir="ltr" mt={6}>
          dev: {debugInfo}
        </Text>
      )}
      {wasNotFound && (
        <Text fz={13} c="var(--app-error)" mt={6}>
          לא מצאנו את הכתובת. אפשר לנסח אחרת, או לבחור על המפה.
        </Text>
      )}
    </form>
  );
}
