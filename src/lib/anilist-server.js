// AniList fills in what Kitsu lacks: air times, recommendations and voice actors.
// It needs no key but allows only about 30 requests a minute, so everything is cached
// and each anime takes a single request.
import { kitsuJson, isId } from "@/lib/kitsu-server";
import { cleanText, toCardAnime } from "@/lib/format";

const HOUR = 3600;
const DAY = 24 * HOUR;

async function anilist(query, variables, revalidate = HOUR) {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate },
  });
  // AniList answers 404 when the id is unknown
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`AniList request failed: ${response.status}`);
  return (await response.json()).data;
}

/** Match AniList ids to Kitsu anime, 20 at a time. Returns a Map of AniList id to anime. */
export async function findKitsuAnime(anilistIds) {
  const ids = [...new Set(anilistIds)].sort((a, b) => a - b);
  const chunks = [];
  for (let i = 0; i < ids.length; i += 20) chunks.push(ids.slice(i, i + 20));

  const pages = await Promise.all(
    chunks.map((chunk) =>
      kitsuJson(
        "/mappings",
        {
          "filter[externalSite]": "anilist/anime",
          "filter[externalId]": chunk.join(","),
          include: "item",
          "page[limit]": "20",
        },
        { next: { revalidate: DAY } }
      )
    )
  );

  const found = new Map();
  for (const page of pages) {
    const animeById = new Map((page?.included || []).map((anime) => [anime.id, anime]));
    for (const mapping of page?.data || []) {
      const anime = animeById.get(mapping.relationships?.item?.data?.id);
      if (anime) found.set(Number(mapping.attributes.externalId), anime);
    }
  }
  return found;
}

const EXTRAS_QUERY = `query ($id: Int, $idMal: Int) {
  Media(id: $id, idMal: $idMal, type: ANIME) {
    trailer { id site }
    nextAiringEpisode { episode airingAt }
    recommendations(perPage: 15, sort: RATING_DESC) {
      nodes { mediaRecommendation { id type isAdult } }
    }
    characters(perPage: 24, sort: [ROLE, RELEVANCE, ID]) {
      edges {
        role
        node { id name { full } image { large } }
        voiceActors(language: JAPANESE) { id name { full } image { medium } }
      }
    }
  }
}`;

async function getMedia(kitsuId) {
  const mappings = await kitsuJson(`/anime/${kitsuId}/mappings`);
  const idOn = (site) =>
    Number(mappings?.data?.find((m) => m.attributes.externalSite === site)?.attributes.externalId);
  const id = idOn("anilist/anime");
  const idMal = idOn("myanimelist/anime");
  if (!id && !idMal) return null;
  return (await anilist(EXTRAS_QUERY, id ? { id } : { idMal }))?.Media;
}

// Old trailers often get deleted or can't be embedded, so only a working one is offered.
async function findTrailer(youtubeIds) {
  for (const id of new Set(youtubeIds.filter(Boolean))) {
    const video = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
    const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${video}`, {
      next: { revalidate: DAY },
    }).catch(() => null);
    if (response?.ok) return id;
  }
  return null;
}

async function getRelated(kitsuId, media) {
  const ids = (media?.recommendations.nodes || [])
    .map((node) => node.mediaRecommendation)
    .filter((anime) => anime?.type === "ANIME" && !anime.isAdult)
    .map((anime) => anime.id);
  const found = ids.length ? await findKitsuAnime(ids) : new Map();
  const related = ids.map((id) => found.get(id)).filter((anime) => anime && anime.id !== kitsuId);
  if (related.length) return related.slice(0, 10).map(toCardAnime);

  // No recommendations: popular anime from the same main genre.
  const categories = await kitsuJson(`/anime/${kitsuId}/categories`);
  const slug = categories?.data?.[0]?.attributes.slug;
  if (!slug) return [];
  const similar = await kitsuJson("/anime", {
    "filter[categories]": slug,
    sort: "-user_count",
    "page[limit]": "11",
  });
  return (similar?.data || [])
    .filter((anime) => anime.id !== kitsuId)
    .slice(0, 10)
    .map(toCardAnime);
}

// AniList sends a "no picture" drawing instead of nothing.
const pictureOf = (url) => (url && !url.endsWith("/default.jpg") ? url : null);

const toVoice = ({ id, name, image }) => ({
  id,
  name: name.full,
  image: pictureOf(image.medium),
  href: `/voice-actors/${id}`,
});

async function getCharacters(kitsuId, media) {
  if (media?.characters.edges.length) {
    return media.characters.edges.map(({ role, node, voiceActors: [voice] }) => ({
      id: node.id,
      name: node.name.full,
      role: role.toLowerCase(),
      image: pictureOf(node.image.large),
      href: `/characters/${node.id}`,
      voice: voice && toVoice(voice),
    }));
  }

  const json = await kitsuJson(`/anime/${kitsuId}/characters`, { include: "character", sort: "role" });
  const characters = new Map((json?.included || []).map((item) => [item.id, item.attributes]));
  return (json?.data || []).flatMap(({ id, attributes, relationships }) => {
    const character = characters.get(relationships?.character?.data?.id);
    if (!character) return [];
    // Kitsu's resized versions have broken colours; only the original is right.
    return [{ id, name: character.name, role: attributes.role, image: character.image?.original }];
  });
}

/**
 * Everything about an anime that needs AniList, in one go.
 * @returns {Promise<{complete: boolean, extras: Object}>}  Not complete when AniList failed,
 *   in which case Kitsu fills in what it can and the answer shouldn't be kept.
 */
export async function getAnimeExtras(kitsuId) {
  let media = null;
  let complete = true;
  try {
    media = await getMedia(kitsuId);
  } catch (error) {
    console.error("AniList extras failed:", error);
    complete = false;
  }
  const anime = await kitsuJson(`/anime/${kitsuId}`);

  const [trailerId, related, characters] = await Promise.all([
    findTrailer([
      media?.trailer?.site === "youtube" && media.trailer.id,
      anime?.data?.attributes.youtubeVideoId,
    ]),
    getRelated(kitsuId, media),
    getCharacters(kitsuId, media),
  ]);
  return {
    complete,
    extras: { trailerId, nextEpisode: media?.nextAiringEpisode ?? null, related, characters },
  };
}

const SCHEDULE_QUERY = `query ($page: Int, $from: Int, $to: Int) {
  Page(page: $page, perPage: 50) {
    pageInfo { hasNextPage }
    airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
      id
      episode
      airingAt
      media { id isAdult title { english romaji } coverImage { large } }
    }
  }
}`;
const MAX_SCHEDULE_PAGES = 6;

/** Episodes airing over the next week, or null when AniList fails. */
export async function getSchedule() {
  // Whole hours, so visits within the same hour share the cached answer. It starts a day
  // back and ends a day late because "today" depends on the visitor's time zone.
  const hour = Math.floor(Date.now() / 1000 / HOUR) * HOUR;
  const range = { from: hour - DAY, to: hour + 8 * DAY };
  try {
    const airings = [];
    for (let page = 1; page <= MAX_SCHEDULE_PAGES; page += 1) {
      const { Page } = await anilist(SCHEDULE_QUERY, { ...range, page });
      airings.push(...Page.airingSchedules.filter(({ media }) => media && !media.isAdult));
      if (!Page.pageInfo.hasNextPage) break;
    }
    const found = await findKitsuAnime(airings.map(({ media }) => media.id));
    return airings.map(({ id, episode, airingAt, media }) => {
      const match = found.get(media.id);
      const title = media.title.english || media.title.romaji;
      return {
        id,
        episode,
        airingAt,
        // Shows Kitsu doesn't have yet lead to a search instead of a page of their own.
        href: match ? `/detail/${match.id}` : `/search?q=${encodeURIComponent(title)}`,
        anime: match
          ? toCardAnime(match)
          : {
              id: `anilist-${media.id}`,
              attributes: { canonicalTitle: title, posterImage: { small: media.coverImage.large } },
            },
      };
    });
  } catch (error) {
    console.error("AniList schedule failed:", error);
    return null;
  }
}

const CHARACTER_QUERY = `query ($id: Int) {
  Character(id: $id) {
    name { full native }
    image { large }
    gender
    age
    description(asHtml: false)
    media(perPage: 25, sort: POPULARITY_DESC, type: ANIME) {
      edges {
        characterRole
        voiceActors(language: JAPANESE) { id name { full } image { medium } }
        node { id isAdult }
      }
    }
  }
}`;

/** A character with the anime they are in, or null when there is none with this id. */
export async function getCharacter(id) {
  if (!isId(id)) return null;
  const character = (await anilist(CHARACTER_QUERY, { id: Number(id) }, DAY))?.Character;
  if (!character) return null;
  const edges = character.media.edges.filter(({ node }) => node && !node.isAdult);
  const found = await findKitsuAnime(edges.map(({ node }) => node.id));
  const voices = new Map(edges.flatMap(({ voiceActors }) => voiceActors).map((voice) => [voice.id, toVoice(voice)]));
  // Two AniList entries can be the same anime on Kitsu
  const appearances = new Map();
  for (const { node, characterRole } of edges) {
    const anime = found.get(node.id);
    if (anime && !appearances.has(anime.id)) {
      appearances.set(anime.id, { anime: toCardAnime(anime), role: characterRole.toLowerCase() });
    }
  }
  return {
    name: character.name.full,
    nativeName: character.name.native,
    image: pictureOf(character.image.large),
    gender: character.gender,
    age: character.age,
    description: cleanText(character.description),
    voices: [...voices.values()].slice(0, 6),
    appearances: [...appearances.values()],
  };
}

const ROLES_FIELDS = `edges {
  characterRole
  characters { id name { full } image { large } }
  node { type isAdult title { english romaji } }
}`;
// AniList gives at most 25 roles at a time
const VOICE_ACTOR_QUERY = `query ($id: Int) {
  Staff(id: $id) {
    name { full native }
    image { large }
    description(asHtml: false)
    dateOfBirth { year month day }
    homeTown
    first: characterMedia(perPage: 25, page: 1, sort: POPULARITY_DESC) { ${ROLES_FIELDS} }
    second: characterMedia(perPage: 25, page: 2, sort: POPULARITY_DESC) { ${ROLES_FIELDS} }
  }
}`;

/** "October 24, 1986", or as much of it as is known. */
function formatBirthday({ year, month, day }) {
  if (!month) return year ? String(year) : null;
  const options = { month: "long", ...(day && { day: "numeric" }), ...(year && { year: "numeric" }) };
  return new Date(Date.UTC(year || 2000, month - 1, day || 1)).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

/** A voice actor with their best known characters, or null when there is none with this id. */
export async function getVoiceActor(id) {
  if (!isId(id)) return null;
  const staff = (await anilist(VOICE_ACTOR_QUERY, { id: Number(id) }, DAY))?.Staff;
  if (!staff) return null;
  const roles = new Map();
  for (const { characterRole, characters, node } of [...staff.first.edges, ...staff.second.edges]) {
    if (node?.type !== "ANIME" || node.isAdult) continue;
    for (const character of characters) {
      // Sorted by popularity, so a character keeps their best known anime
      if (!character || roles.has(character.id)) continue;
      roles.set(character.id, {
        id: character.id,
        name: character.name.full,
        image: pictureOf(character.image.large),
        role: characterRole.toLowerCase(),
        href: `/characters/${character.id}`,
        anime: node.title.english || node.title.romaji,
      });
    }
  }
  return {
    name: staff.name.full,
    nativeName: staff.name.native,
    image: pictureOf(staff.image.large),
    birthday: formatBirthday(staff.dateOfBirth),
    homeTown: staff.homeTown,
    description: cleanText(staff.description),
    roles: [...roles.values()],
  };
}
