import { type FormEvent, useState } from "react";
import { ActionIcon, TextInput } from "@mantine/core";
import { type GeocodeResult, geocode } from "../../api/geocode";
import { useAsyncAction } from "../../hooks/common/useAsyncAction";
import { friendlyError } from "../../lib/errors";
import { boundsAround } from "../../lib/geo";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";
import type { LatLng } from "../../types";
import BenchLoader from "../common/BenchLoader";
import { SearchIcon } from "../common/icons";

/** Results around `near` are preferred, within about this many degrees (≈ 5 km). */
const NEARBY_DEGREES = 0.05;

interface Props {
  placeholder: string;
  /** Prefer addresses around here */
  near: () => LatLng | null;
  onFound: (place: GeocodeResult) => void;
  className?: string;
}

/** Type an address, press Enter. (One request per search and no suggestions while typing: the public geocoder's rules.) */
export default function AddressSearch({ placeholder, near, onFound, className }: Props) {
  const [query, setQuery] = useState("");
  const { run, isRunning } = useAsyncAction(async () => {
    try {
      const center = near();
      const place = await geocode(query.trim(), center ? boundsAround(center, NEARBY_DEGREES) : null);
      if (place) onFound(place);
      else toast.info(MESSAGES.addressNotFound);
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.addressSearchFailed));
    }
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim() && !isRunning) run();
  }

  return (
    <form className={className} onSubmit={submit}>
      <TextInput
        size="md"
        type="search"
        enterKeyHint="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        rightSection={
          isRunning ? (
            <BenchLoader size={20} label="מחפשים כתובת" />
          ) : (
            <ActionIcon type="submit" variant="subtle" size={40} aria-label="חיפוש">
              <SearchIcon />
            </ActionIcon>
          )
        }
        rightSectionWidth={44}
        rightSectionPointerEvents="all"
      />
    </form>
  );
}
