import { pageMetadata } from "@/lib/metadata";
import { getSeason } from "@/lib/seasons";
import SeasonPage from "./[year]/[season]/page";

// Checked again every hour, so a new season shows up by itself.
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Anime Seasons",
  description: "New anime from this season, and every season back to 1960.",
  path: "/seasons",
});

/** The current season. */
export default function SeasonsPage() {
  const { year, season } = getSeason(new Date());
  return <SeasonPage params={Promise.resolve({ year: String(year), season })} />;
}
