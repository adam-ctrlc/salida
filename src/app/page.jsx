import HomeView from "./HomeView";
import { getHomeLists } from "@/lib/kitsu-server";

export default async function HomePage() {
  return <HomeView lists={await getHomeLists()} />;
}
