export const SEASONS = [
  { value: "winter", label: "Winter" },
  { value: "spring", label: "Spring" },
  { value: "summer", label: "Summer" },
  { value: "fall", label: "Fall" },
];

export const FIRST_YEAR = 1960;
export const getLastYear = () => new Date().getFullYear() + 1;

const seasonIndex = (season) => SEASONS.findIndex(({ value }) => value === season);

export const seasonPath = ({ year, season }) => `/seasons/${year}/${season}`;

/** "Fall 2026" */
export const seasonTitle = ({ year, season }) => `${SEASONS[seasonIndex(season)]?.label ?? ""} ${year}`.trim();

/** The season a date falls in: winter starts in January, spring in April, and so on. */
export const getSeason = (date) => ({
  year: date.getFullYear(),
  season: SEASONS[Math.floor(date.getMonth() / 3)].value,
});

/** The season before (-1) or after (1), or null outside the years the site covers. */
export function shiftSeason({ year, season }, step) {
  const total = Number(year) * 4 + seasonIndex(season) + step;
  const shifted = { year: Math.floor(total / 4), season: SEASONS[total % 4].value };
  return isValidSeason(shifted) ? shifted : null;
}

export function isValidSeason({ year, season }) {
  return (
    /^\d{4}$/.test(year) && year >= FIRST_YEAR && year <= getLastYear() && seasonIndex(season) !== -1
  );
}
