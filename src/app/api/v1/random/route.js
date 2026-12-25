import { kitsuJson } from "@/lib/kitsu-server";

// About this many anime are both well rated and widely watched.
const POOL_SIZE = 1000;

export async function GET() {
  const pick = async (offset) => {
    const json = await kitsuJson("/anime", {
      "filter[averageRating]": "75..100",
      "filter[userCount]": "5000..",
      "filter[ageRating]": "G,PG,R",
      sort: "-user_count",
      "page[limit]": "1",
      "page[offset]": String(offset),
    });
    return json?.data?.[0];
  };
  const anime = (await pick(Math.floor(Math.random() * POOL_SIZE))) ?? (await pick(0));
  return Response.json(anime ? { id: anime.id } : { error: "Nothing found" }, {
    status: anime ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
