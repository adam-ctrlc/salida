import { pageMetadata } from "@/lib/metadata";
import MyListView from "./MyListView";

export const metadata = pageMetadata({
  title: "My List",
  description: "Anime you saved for later.",
  path: "/my-list",
});

export default function MyListPage() {
  return <MyListView />;
}
