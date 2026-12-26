import classes from "./Logo.module.css";

/** The logo: the word sits on a bench, and the cat sits next to it. Text in the app's own font, so it stays sharp. */
export default function Logo() {
  return (
    <svg className={classes.logo} viewBox="0 0 176 62" role="img" aria-label="הספסל">
      <text className={classes.word} x="170" y="41" textLength="118" lengthAdjust="spacingAndGlyphs">
        הספסל
      </text>
      <path className={classes.cat} d="M12 45c-1-14 3-22 8-25L18.500 6.500 26 12.500c2.500-.8 5.500-.8 8 0l7.500-6L40 20c5 3 9 11 8 25Z" />
      <path className={classes.eyes} d="M23.500 21.500a2 2.200 0 1 0 .1 0ZM36.500 21.500a2 2.200 0 1 0 .1 0Z" />
      <path className={classes.bench} d="M2 45h172v6H2ZM16 51h6l-2 11h-6ZM154 51h6l2 11h-6Z" />
    </svg>
  );
}
