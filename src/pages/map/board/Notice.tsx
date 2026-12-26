import { type CSSProperties, useState } from "react";
import PaperSheet, { hashOf } from "../../../components/notice/PaperSheet";
import { TearStrips } from "../../../components/notice/TearStrips";
import { mainCategory } from "../../../lib/categories";
import { formatDistance } from "../../../lib/geo";
import { noticeText } from "../../../lib/noticeText";
import { formatNoticeAge } from "../../../lib/timeAgo";
import type { Bench } from "../../../types";
import classes from "./Notice.module.css";

interface Props {
  bench: Bench;
  meters: number;
  /** The current time, for "5 minutes ago" */
  now: number;
  onOpen: () => void;
}

/** From this many letters on, the headline is written smaller */
const LONG_TITLE = 26;
const PHOTO_RATIOS = ["4 / 3", "1 / 1", "5 / 4"];

/** One notice on the board. Every notice is slightly crooked, always the same way (it depends on its id). */
export default function Notice({ bench, meters, now, onOpen }: Props) {
  const [isPhotoBroken, setIsPhotoBroken] = useState(false);
  const { title, details } = noticeText(bench);
  const hash = hashOf(bench.id);
  const hasPhoto = bench.photo_url !== null && !isPhotoBroken;
  const style = { "--tilt": `${((hash % 9) - 4) * 0.22}deg`, "--photo-ratio": PHOTO_RATIOS[hash % PHOTO_RATIOS.length] } as CSSProperties;

  return (
    <button type="button" className={classes.notice} style={style} data-has-photo={hasPhoto || undefined} data-long-title={title.length > LONG_TITLE || undefined} onClick={onOpen}>
      <PaperSheet seed={bench.id} category={mainCategory(bench)} className={classes.paper}>
        {hasPhoto && <img className={classes.photo} data-fly src={bench.photo_url as string} alt="" loading="lazy" onError={() => setIsPhotoBroken(true)} />}
        <span className={classes.title}>{title}</span>
        {details && <span className={classes.details}>{details}</span>}
        <span className={classes.meta}>
          <span>{[bench.address?.split(",")[0], formatDistance(meters)].filter(Boolean).join(", ")}</span>
          <span className={classes.age}>{formatNoticeAge(bench, now)}</span>
        </span>
      </PaperSheet>
      <TearStrips onWayCount={bench.on_way_count} />
    </button>
  );
}
