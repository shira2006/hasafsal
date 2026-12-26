import classes from "./Cat.module.css";

interface Props {
  /** "sit" = the whole cat; "peek" = head and paws, looking over the edge of whatever is under it */
  pose?: "sit" | "peek";
  /** Drawing height in pixels */
  size?: number;
}

/**
 * The street cat that lives around the bench and goes with the story: the empty board, the greeting, dialogs, loading,
 * the logo. Decoration only (hidden from screen readers): the words next to it say everything.
 */
export default function Cat({ pose = "sit", size = 120 }: Props) {
  const isPeeking = pose === "peek";
  const height = isPeeking ? 66 : 128;
  return (
    <svg className={classes.cat} viewBox={`0 0 122 ${height}`} height={size} width={(size * 122) / height} aria-hidden="true">
      {isPeeking ? (
        <>
          <CatHead />
          <path className={classes.fur} d="M23 66v-7a8 8 0 0 1 16 0v7ZM81 66v-7a8 8 0 0 1 16 0v7Z" />
        </>
      ) : (
        <>
          <path className={classes.tail} d="M80 116C108 121 117 98 105 83c-5-7 0-14 6-12" />
          <path className={classes.fur} d="M60 44C41 48 31 78 29 106c-.6 11 5 18 15 18h33c10 0 15.500-7 15-18-2-28-13-58-32-62Z" />
          <path className={classes.bib} d="M49 60c-3 17 3 31 11 37 8-6 14-20 11-37Z" />
          <path className={classes.line} d="M52 124v-15M68 124v-15" />
          <path className={classes.scarf} d="M41 55c11 8 27 8 38 0l3 8c-12 9-32 9-44 0Z" />
          <path className={classes.scarf} d="M55 66h11l3 16-8.500-5-8.500 5Z" />
          <CatHead />
        </>
      )}
    </svg>
  );
}

function CatHead() {
  return (
    <>
      <path className={classes.fur} d="M35 40C33 28 32 17 34 8c.6-3 4-3.600 6-1.700L51 16.500c6-1.500 12-1.500 18 0L80 6.300c2-1.900 5.400-1.300 6 1.700 2 9 1 20-1 32-2.400 14-12 21-25 21S37.400 54 35 40Z" />
      <g className={classes.eyes}>
        <ellipse className={classes.eye} cx="49" cy="37" rx="5.600" ry="5.800" />
        <ellipse className={classes.eye} cx="71" cy="37" rx="5.600" ry="5.800" />
        <ellipse className={classes.fur} cx="49.800" cy="37" rx="1.900" ry="4.600" />
        <ellipse className={classes.fur} cx="71.800" cy="37" rx="1.900" ry="4.600" />
      </g>
      <path className={classes.nose} d="M57.500 46h5L60 49Z" />
      <path className={classes.whiskers} d="M43 47l-13-2M43 50l-12 3M77 47l13-2M77 50l12 3" />
    </>
  );
}
