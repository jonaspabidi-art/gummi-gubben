/** Ordbilden är ritad. A:et är ett kavajslag med hack, utan tvärstreck. */
export function Logga() {
  return (
    <svg className="logga" viewBox="0 0 211 40" role="img" aria-label="Lapell">
      <g fill="none" stroke="currentColor" strokeWidth="4.4">
        <path d="M2.2 0V37.8H22" />
        <path d="M81.2 40V2.2H92a10.6 10.6 0 0 1 0 21.2H81.2" />
        <path d="M137 2.2H117.200V37.800H137M117.200 19.400H133" />
        <path d="M152.200 0V37.800H172" />
        <path d="M187.200 0V37.800H207" />
      </g>
      <path fill="currentColor" d="M29 40 44.600 0H50L58.200 21 53.400 23 60.600 27.100 65.600 40H60.800L47.200 5.600 33.800 40Z" />
    </svg>
  );
}

/** Två slag som möts. Används som ikon. */
export function Symbol() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="currentColor" d="M10 4H15L24 44 5 19 11 17 7 12Z M38 4H33L24 44 43 19 37 17 41 12Z" />
    </svg>
  );
}
