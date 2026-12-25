import { redirect } from "next/navigation";
import { getSeason, seasonPath } from "@/lib/seasons";

// The season changes with the date, so this can't be decided when the site is built.
export const dynamic = "force-dynamic";

export default function SeasonsPage() {
  redirect(seasonPath(getSeason(new Date())));
}
