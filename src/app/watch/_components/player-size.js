// The player is taken out of the page flow and runs on behind the episode row, which
// sits on top of its faded lower part. The spacer holds the place of the part above
// that row; it is shorter by the header and its margin (6rem), which already push the
// page down. The extra 15rem / 17rem is the part behind the episode row.
export const PLAYER_HEIGHT =
  "h-[calc(clamp(320px,50vw,72vh)+15rem)] md:h-[calc(clamp(320px,50vw,72vh)+17rem)]";
export const PLAYER_SPACER = "h-[calc(clamp(320px,50vw,72vh)-6rem)]";
export const PLAYER_CONTROLS_BOTTOM = "bottom-60 md:bottom-[17rem]";
export const PLAYER_SKELETON_FADE = "[mask-image:linear-gradient(black_40%,transparent)]";
