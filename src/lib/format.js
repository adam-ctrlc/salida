/** The display details every card, row and hero needs, worked out from a Kitsu anime. */
export function getAnimeInfo(anime) {
  const attr = anime?.attributes ?? {};
  return {
    title: attr.titles?.en || attr.titles?.en_jp || attr.canonicalTitle || "Untitled Anime",
    // Kitsu scores out of 100; the site shows them out of 10.
    rating: attr.averageRating ? (parseFloat(attr.averageRating) / 10).toFixed(1) : null,
    year: attr.startDate ? new Date(attr.startDate).getUTCFullYear() : null,
    poster: attr.posterImage?.small || attr.posterImage?.tiny || null,
    showType: attr.showType,
    episodeCount: attr.episodeCount,
  };
}

/** "Apr 3, 2016", or "April 3, 2016" with month "long". UTC, so server and browser agree. */
export function formatDate(date, month = "short") {
  if (!date) return null;
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month,
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Just what a card shows, for anime that are stored in the browser or sent in bulk. */
export function toCardAnime({ id, attributes }) {
  const { titles, canonicalTitle, posterImage, averageRating, startDate, showType } = attributes;
  return {
    id,
    attributes: {
      titles: { en: titles?.en, en_jp: titles?.en_jp },
      canonicalTitle,
      posterImage: { small: posterImage?.small || posterImage?.tiny },
      averageRating,
      startDate,
      showType,
      episodeCount: attributes.episodeCount,
      synopsis: attributes.synopsis?.slice(0, 220),
    },
  };
}

/** "in 2 days", "in 5 hours" or "in 12 minutes". airingAt is in seconds, now in milliseconds. */
export function formatCountdown(airingAt, now) {
  const minutes = Math.max(1, Math.round((airingAt * 1000 - now) / 60_000));
  const [value, unit] =
    minutes >= 2880
      ? [Math.floor(minutes / 1440), "day"]
      : minutes >= 60
        ? [Math.floor(minutes / 60), "hour"]
        : [minutes, "minute"];
  return `in ${value} ${unit}${value === 1 ? "" : "s"}`;
}

/** Seconds as "4:05". */
export const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** AniList text without its formatting. Spoilers and lines that are only links are left out. */
export function cleanText(text) {
  if (!text) return "";
  return text
    .replace(/~![\s\S]*?!~/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .filter((line) => {
      const hasLink = /\]\(/.test(line);
      return !hasLink || line.replace(/\[[^\]]*\]\([^)]*\)?/g, "").replace(/[\s|)•,-]/g, "") !== "";
    })
    .join("\n")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/__|\*\*|~~~/g, "")
    .replace(/(^|[^\w])[_*]([^_*\n]+)[_*](?!\w)/g, "$1$2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
