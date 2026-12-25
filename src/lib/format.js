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
