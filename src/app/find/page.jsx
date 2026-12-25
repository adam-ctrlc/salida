import { pageMetadata } from "@/lib/metadata";
import FindView from "./FindView";

export const metadata = pageMetadata({
  title: "Find Anime by Image",
  description: "Upload a screenshot to find out which anime and episode it is from.",
  path: "/find",
});

export default function FindPage() {
  return <FindView />;
}
