// The player is taken out of the page flow so it can run behind the header.
//
// Phones: the whole 16:9 picture below the header (4.75rem), then its controls (6.5rem).
// From md up: it also runs on behind the episode row, which sits on top of its faded
// lower part (the extra 17rem).
//
// The spacer holds the player's place in the page. It is shorter by the header and its
// margin (6rem), which already push the page down.
export const PLAYER_HEIGHT =
  "h-[calc(4.75rem+56.25vw+6.5rem)] md:h-[calc(clamp(320px,50vw,72vh)+17rem)]";
export const PLAYER_SPACER = "h-[calc(56.25vw+6.25rem)] md:h-[calc(clamp(320px,50vw,72vh)-6rem)]";
export const PLAYER_PICTURE = "top-[4.75rem] aspect-video md:bottom-0 md:top-0 md:aspect-auto";
export const PLAYER_CONTROLS_BOTTOM = "bottom-0 md:bottom-[17rem]";
export const PLAYER_SKELETON_FADE = "[mask-image:linear-gradient(black_40%,transparent)]";
