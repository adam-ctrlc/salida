// Distinct badge styling per Kitsu showType, so "TV", "Movie", "OVA", etc. are
// each visually unique on cards and detail pages.
const SHOW_TYPE_STYLES = {
  tv: "border-purple-400/30 bg-purple-600/30 text-purple-100",
  movie: "border-amber-400/30 bg-amber-500/30 text-amber-100",
  ova: "border-rose-400/30 bg-rose-600/30 text-rose-100",
  ona: "border-cyan-400/30 bg-cyan-600/30 text-cyan-100",
  special: "border-emerald-400/30 bg-emerald-600/30 text-emerald-100",
  music: "border-fuchsia-400/30 bg-fuchsia-600/30 text-fuchsia-100",
};

const DEFAULT_STYLE = "border-white/20 bg-white/15 text-gray-100";

export function showTypeBadgeClass(showType) {
  return SHOW_TYPE_STYLES[(showType || "").toLowerCase()] || DEFAULT_STYLE;
}
